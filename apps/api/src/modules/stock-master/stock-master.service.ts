import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DEFAULT_WHITELIST_SYMBOLS, INDEX_SEEDS } from './seed-instruments';

const SCRIP_MASTER_URL =
  process.env.SMARTAPI_SCRIP_MASTER_URL ??
  'https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json';

const BATCH_SIZE = 2000;
const SYNC_META_KEY = 'stock-master:sync';

type RawScrip = {
  token: string;
  symbol: string;
  name: string;
  expiry?: string;
  strike?: string | number;
  lotsize?: string | number;
  instrumenttype?: string;
  exch_seg?: string;
  tick_size?: string | number;
};

type Normalised = {
  token: string;
  symbol: string;
  name: string | null;
  exchange: string;
  segment: string;
  instrumentType: string;
  lotSize: number;
  tickSize: number;
  expiry: Date | null;
  strike: number | null;
  optionType: string | null;
};

@Injectable()
export class StockMasterService {
  private readonly log = new Logger(StockMasterService.name);
  private syncing = false;

  constructor(private prisma: PrismaService) {}

  /** Daily refresh at 06:30 IST. Angel publishes a fresh scrip master each morning. */
  @Cron('0 30 6 * * *', { timeZone: 'Asia/Kolkata' })
  async dailyRefresh() {
    this.log.log('cron: stock master refresh');
    try { await this.sync(); } catch (e) { this.log.error(`cron sync failed: ${(e as Error).message}`); }
  }

  /** On boot: seed indices immediately, then trigger a scrip master pull if the table is empty. */
  async ensureSeeded() {
    await this.seedIndices();
    const count = await this.prisma.instrument.count();
    if (count <= INDEX_SEEDS.length) {
      this.log.log('instrument table only has index seeds — fetching scrip master');
      this.sync().catch((e) => this.log.error(`initial sync failed: ${(e as Error).message}`));
    } else {
      // Make sure the curated whitelist is applied even if sync isn't re-run.
      await this.applyDefaultWhitelist().catch((e) =>
        this.log.warn(`default-whitelist apply skipped: ${(e as Error).message}`),
      );
    }
  }

  /**
   * Always-present index instruments for the topbar/watchlists. The Angel scrip master
   * already includes NIFTY/BANKNIFTY/FINNIFTY/MIDCPNIFTY/SENSEX with their canonical
   * tokens (e.g. `26009` for BANKNIFTY) and `instrumentType="EQ"`. We don't insert a
   * second pseudo-row (that would violate the `(exchange, symbol)` unique key) — instead
   * we upsert by `(exchange, symbol)` so the existing scrip-master row is upgraded to
   * `INDEX` type, marked whitelisted, and given a friendly name. Its token is preserved
   * so live-tick subscriptions stay valid.
   */
  async seedIndices() {
    for (const ix of INDEX_SEEDS) {
      try {
        await this.prisma.instrument.upsert({
          where: { exchange_symbol: { exchange: ix.exchange, symbol: ix.symbol } },
          create: {
            token: ix.token, symbol: ix.symbol, name: ix.name,
            exchange: ix.exchange, segment: ix.segment,
            instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05,
            expiry: null, strike: null, optionType: null,
            whitelisted: true,
          },
          update: {
            name: ix.name, instrumentType: 'INDEX',
            lotSize: 1, tickSize: 0.05, whitelisted: true,
          },
        });
      } catch (e) {
        this.log.warn(`index seed ${ix.symbol} failed: ${(e as Error).message}`);
      }
    }
  }

  /** Flip whitelist=true for all DEFAULT_WHITELIST_SYMBOLS that exist in the table. */
  async applyDefaultWhitelist(): Promise<{ matched: number }> {
    const r = await this.prisma.instrument.updateMany({
      where: { symbol: { in: DEFAULT_WHITELIST_SYMBOLS }, instrumentType: { in: ['EQ', 'INDEX'] } },
      data: { whitelisted: true },
    });
    if (r.count > 0) this.log.log(`auto-whitelisted ${r.count} default instruments`);
    return { matched: r.count };
  }

  /**
   * Pull the full scrip master JSON, normalise, and bulk-upsert. Idempotent.
   *
   * Strategy: fetch all rows once, dedupe by token, partition into "exists" vs "new",
   * createMany the new ones in chunks (skipDuplicates is a safety net), and updateMany the
   * existing rows row-by-row only when their material fields changed. This is ~10× faster
   * than the previous per-row upsert in a transaction.
   */
  async sync(): Promise<{ fetched: number; inserted: number; updated: number; skipped: number; durationMs: number }> {
    if (this.syncing) throw new Error('a sync is already running');
    this.syncing = true;
    const startedAt = Date.now();
    let fetched = 0, inserted = 0, updated = 0, skipped = 0;

    try {
      this.log.log(`fetching ${SCRIP_MASTER_URL}`);
      const res = await fetch(SCRIP_MASTER_URL, { headers: { 'User-Agent': 'EzFunded/1.0' } });
      if (!res.ok) throw new Error(`scrip master HTTP ${res.status}`);
      const raw = (await res.json()) as RawScrip[];
      fetched = raw.length;

      // Normalise + dedupe by token
      const byToken = new Map<string, Normalised>();
      for (const r of raw) {
        const n = this.normalise(r);
        if (n) byToken.set(n.token, n);
      }
      const allTokens = Array.from(byToken.keys());
      this.log.log(`normalised ${byToken.size} unique tokens (raw ${fetched}) — diffing against DB`);

      // Pull existing token+symbol+lotSize+tickSize+expiry to decide insert vs update.
      const existing = new Map<string, { symbol: string; lotSize: number; tickSize: number; expiry: Date | null }>();
      for (let i = 0; i < allTokens.length; i += 5000) {
        const chunk = allTokens.slice(i, i + 5000);
        const rows = await this.prisma.instrument.findMany({
          where: { token: { in: chunk } },
          select: { token: true, symbol: true, lotSize: true, tickSize: true, expiry: true },
        });
        for (const r of rows) existing.set(r.token, { symbol: r.symbol, lotSize: r.lotSize, tickSize: r.tickSize, expiry: r.expiry });
      }

      const toInsert: Normalised[] = [];
      const toUpdate: Normalised[] = [];
      for (const n of byToken.values()) {
        const e = existing.get(n.token);
        if (!e) { toInsert.push(n); continue; }
        const same =
          e.symbol === n.symbol &&
          e.lotSize === n.lotSize &&
          e.tickSize === n.tickSize &&
          (e.expiry?.getTime() ?? null) === (n.expiry?.getTime() ?? null);
        if (same) skipped++;
        else toUpdate.push(n);
      }

      this.log.log(`plan: insert ${toInsert.length} · update ${toUpdate.length} · skip ${skipped}`);

      // Bulk-insert new rows
      for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
        const batch = toInsert.slice(i, i + BATCH_SIZE).map((n) => ({ ...n, whitelisted: false }));
        try {
          const r = await this.prisma.instrument.createMany({ data: batch as Prisma.InstrumentCreateManyInput[], skipDuplicates: true });
          inserted += r.count;
        } catch (e) {
          this.log.warn(`insert batch ${i}: ${(e as Error).message}`);
        }
      }

      // Per-row updates for changed instruments. We do these in transactions of 500 to bound roundtrips.
      for (let i = 0; i < toUpdate.length; i += 500) {
        const batch = toUpdate.slice(i, i + 500);
        try {
          await this.prisma.$transaction(
            batch.map((n) =>
              this.prisma.instrument.update({
                where: { token: n.token },
                data: {
                  symbol: n.symbol, name: n.name, exchange: n.exchange, segment: n.segment,
                  instrumentType: n.instrumentType, lotSize: n.lotSize, tickSize: n.tickSize,
                  expiry: n.expiry, strike: n.strike, optionType: n.optionType,
                },
              }),
            ),
          );
          updated += batch.length;
        } catch (e) {
          this.log.warn(`update batch ${i}: ${(e as Error).message}`);
        }
      }

      // Re-apply curated whitelist + ensure index seeds survived a sync.
      await this.seedIndices();
      const wl = await this.applyDefaultWhitelist();

      const durationMs = Date.now() - startedAt;
      this.log.log(
        `sync done · fetched=${fetched} unique=${byToken.size} inserted=${inserted} updated=${updated} skipped=${skipped} ` +
        `whitelisted=${wl.matched} in ${(durationMs / 1000).toFixed(1)}s`,
      );

      const meta = { lastRunAt: new Date(), fetched, unique: byToken.size, inserted, updated, skipped, whitelisted: wl.matched, durationMs };
      await this.prisma.systemConfig.upsert({
        where: { key: SYNC_META_KEY },
        create: { key: SYNC_META_KEY, value: meta as any },
        update: { value: meta as any },
      });

      return { fetched, inserted, updated, skipped, durationMs };
    } finally {
      this.syncing = false;
    }
  }

  async lastSync() {
    const r = await this.prisma.systemConfig.findUnique({ where: { key: SYNC_META_KEY } });
    return r?.value ?? null;
  }

  isSyncing() { return this.syncing; }

  /** Convert Angel One scrip row into our Instrument shape. Returns null on bad rows. */
  private normalise(s: RawScrip): Normalised | null {
    if (!s?.token || !s?.symbol || !s?.exch_seg) return null;
    const exchange = ((): string => {
      switch (s.exch_seg) {
        case 'NSE': return 'NSE';
        case 'BSE': return 'BSE';
        case 'NFO': return 'NSE';
        case 'BFO': return 'BSE';
        case 'MCX': return 'MCX';
        case 'CDS': return 'NSE';
        case 'BCD': return 'BSE';
        default: return s.exch_seg;
      }
    })();
    const segment = s.exch_seg;
    const instrumentType = (s.instrumenttype || '').toString().toUpperCase() || 'EQ';
    const lotSize = Number(s.lotsize ?? 1) || 1;
    const tickSize = Number(s.tick_size ?? 5) / 100; // SmartAPI gives ticks in paise units
    let expiry: Date | null = null;
    if (s.expiry && typeof s.expiry === 'string' && s.expiry.length >= 7) {
      const d = new Date(s.expiry);
      if (!isNaN(d.getTime())) expiry = d;
    }
    const strike = s.strike != null && Number(s.strike) > 0 ? Number(s.strike) / 100 : null;
    const optionType =
      ['CE', 'PE'].includes(instrumentType)
        ? instrumentType
        : s.symbol.endsWith('CE') ? 'CE'
        : s.symbol.endsWith('PE') ? 'PE'
        : null;

    return {
      token: String(s.token),
      symbol: s.symbol,
      name: s.name ?? null,
      exchange, segment, instrumentType,
      lotSize, tickSize, expiry, strike, optionType,
    };
  }
}
