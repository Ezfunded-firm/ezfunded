import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Three watchlists are auto-created the first time a user opens GET /watchlists.
// "My Watchlist" stays empty for the user to fill; the other two seed common
// liquid symbols so the trader sees something useful immediately.
const DEFAULT_WATCHLISTS: { name: string; symbols: string[] }[] = [
  { name: 'My Watchlist', symbols: [] },
  { name: 'Indices', symbols: ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'SENSEX'] },
  { name: 'Top Stocks', symbols: ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN', 'BHARTIARTL', 'ITC'] },
];

@Injectable()
export class WatchlistsService {
  private readonly log = new Logger(WatchlistsService.name);
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    await this.ensureDefaults(userId);
    return this.prisma.watchlist.findMany({
      where: { userId }, orderBy: { sortOrder: 'asc' },
      include: { items: { include: { instrument: true }, orderBy: { sortOrder: 'asc' } } },
    });
  }

  get(userId: string, id: string) {
    return this.prisma.watchlist.findFirst({
      where: { id, userId },
      include: { items: { include: { instrument: true }, orderBy: { sortOrder: 'asc' } } },
    });
  }

  async create(userId: string, name: string) {
    const max = await this.prisma.watchlist.aggregate({ where: { userId }, _max: { sortOrder: true } });
    return this.prisma.watchlist.create({
      data: { userId, name: name.trim() || 'New list', sortOrder: (max._max.sortOrder ?? 0) + 1 },
    });
  }

  async rename(userId: string, id: string, name: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id, userId } });
    if (!w) throw new NotFoundException();
    return this.prisma.watchlist.update({ where: { id }, data: { name: name.trim() || w.name } });
  }

  async remove(userId: string, id: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id, userId } });
    if (!w) throw new NotFoundException();
    return this.prisma.watchlist.delete({ where: { id } });
  }

  async addInstrument(userId: string, watchlistId: string, instrumentToken: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!w) throw new ForbiddenException();
    const instrument = await this.prisma.instrument.findUnique({ where: { token: instrumentToken } });
    if (!instrument) throw new NotFoundException('instrument not found');
    const dup = await this.prisma.watchlistItem.findFirst({ where: { watchlistId, instrumentToken } });
    if (dup) return dup;
    const max = await this.prisma.watchlistItem.aggregate({ where: { watchlistId }, _max: { sortOrder: true } });
    return this.prisma.watchlistItem.create({
      data: { watchlistId, instrumentToken, sortOrder: (max._max.sortOrder ?? 0) + 1 },
    });
  }

  async removeInstrument(userId: string, watchlistId: string, itemId: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!w) throw new ForbiddenException();
    return this.prisma.watchlistItem.delete({ where: { id: itemId } });
  }

  /**
   * Idempotent: if the user has zero watchlists, create the three defaults and seed
   * any symbols that exist in the Instrument master. Symbols missing from the master
   * (e.g. before the SmartAPI scrip sync runs) are silently skipped — the watchlist
   * still exists and the user can populate it later.
   */
  async ensureDefaults(userId: string): Promise<void> {
    const count = await this.prisma.watchlist.count({ where: { userId } });
    if (count > 0) return;

    for (let i = 0; i < DEFAULT_WATCHLISTS.length; i++) {
      const def = DEFAULT_WATCHLISTS[i];
      const wl = await this.prisma.watchlist.create({
        data: { userId, name: def.name, sortOrder: i },
      });
      if (def.symbols.length === 0) continue;

      // Resolve symbols → tokens (NSE preferred, then BSE)
      const instruments = await this.prisma.instrument.findMany({
        where: { symbol: { in: def.symbols }, exchange: { in: ['NSE', 'BSE'] } },
        orderBy: [{ exchange: 'asc' }],
      });
      const byToken = new Map<string, string>(); // token → symbol (dedupe by symbol)
      const seenSyms = new Set<string>();
      for (const ins of instruments) {
        if (seenSyms.has(ins.symbol)) continue;
        seenSyms.add(ins.symbol);
        byToken.set(ins.token, ins.symbol);
      }

      const tokens = Array.from(byToken.keys());
      if (tokens.length === 0) {
        this.log.debug(`no instruments matched ${def.name} — skipping seed`);
        continue;
      }

      await this.prisma.watchlistItem.createMany({
        data: tokens.map((token, idx) => ({ watchlistId: wl.id, instrumentToken: token, sortOrder: idx })),
        skipDuplicates: true,
      });
    }
    this.log.log(`seeded default watchlists for user ${userId}`);
  }
}
