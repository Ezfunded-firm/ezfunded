import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const SCRIP_MASTER_URL =
  process.env.SMARTAPI_SCRIP_MASTER_URL ??
  'https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json';

const BATCH_SIZE = 1000;
const SYNC_LOCK_KEY = 'stock-master:sync';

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

@Injectable()
export class StockMasterService {
  private readonly log = new Logger(StockMasterService.name);
  private syncing = false;

  constructor(private prisma: PrismaService) {}

  /** Daily refresh at 06:30 IST (01:00 UTC). */
  @Cron('0 30 6 * * *', { timeZone: 'Asia/Kolkata' })
  async dailyRefresh() {
    this.log.log('cron: stock master refresh');
    try { await this.sync(); } catch (e) { this.log.error(`cron sync failed: ${(e as Error).message}`); }
  }

  /** On boot, kick a refresh if the table is empty so dev gets data without waiting. */
  async ensureSeeded() {
    const count = await this.prisma.instrument.count();
    if (count === 0) {
      this.log.log('instrument table empty — fetching scrip master');
      this.sync().catch((e) => this.log.error(`initial sync failed: ${(e as Error).message}`));
    }
  }

  /** Pull the full scrip master JSON, normalise, and bulk-upsert. Idempotent. */
  async sync(): Promise<{ fetched: number; inserted: number; updated: number; errors: number; durationMs: number }> {
    if (this.syncing) throw new Error('a sync is already running');
    this.syncing = true;
    const startedAt = Date.now();
    let fetched = 0, inserted = 0, updated = 0, errors = 0;
    try {
      this.log.log(`fetching ${SCRIP_MASTER_URL}`);
      const res = await fetch(SCRIP_MASTER_URL, { headers: { 'User-Agent': 'EzFunded/1.0' } });
      if (!res.ok) throw new Error(`scrip master HTTP ${res.status}`);
      const raw = (await res.json()) as RawScrip[];
      fetched = raw.length;
      this.log.log(`fetched ${fetched} instruments — upserting in batches of ${BATCH_SIZE}`);

      const tokensInFeed = new Set<string>();

      for (let i = 0; i < raw.length; i += BATCH_SIZE) {
        const batch = raw.slice(i, i + BATCH_SIZE).map(this.normalise).filter(Boolean) as Prisma.InstrumentCreateInput[];
        for (const ins of batch) tokensInFeed.add(ins.token);

        // Find which already exist to track updated vs inserted counts.
        const existingTokens = new Set(
          (await this.prisma.instrument.findMany({
            where: { token: { in: batch.map((b) => b.token) } },
            select: { token: true },
          })).map((r) => r.token),
        );

        try {
          await this.prisma.$transaction(
            batch.map((ins) =>
              this.prisma.instrument.upsert({
                where: { token: ins.token },
                create: ins,
                update: {
                  symbol: ins.symbol, name: ins.name, exchange: ins.exchange, segment: ins.segment,
                  instrumentType: ins.instrumentType, lotSize: ins.lotSize, tickSize: ins.tickSize,
                  expiry: ins.expiry ?? null, strike: ins.strike ?? null, optionType: ins.optionType ?? null,
                },
              }),
            ),
          );
          for (const b of batch) {
            if (existingTokens.has(b.token)) updated++;
            else inserted++;
          }
        } catch (e) {
          errors += batch.length;
          this.log.warn(`batch ${i / BATCH_SIZE} failed: ${(e as Error).message}`);
        }

        if (i % (BATCH_SIZE * 10) === 0 && i > 0) {
          this.log.log(`progress: ${i}/${raw.length}`);
        }
      }

      // Optionally mark instruments missing from latest feed as delisted (we keep them but log).
      const stale = await this.prisma.instrument.count({ where: { token: { notIn: Array.from(tokensInFeed) } } });
      if (stale > 0) this.log.warn(`${stale} instruments not present in latest feed (kept for historical orders)`);

      const durationMs = Date.now() - startedAt;
      this.log.log(`sync done — fetched=${fetched} inserted=${inserted} updated=${updated} errors=${errors} in ${(durationMs / 1000).toFixed(1)}s`);

      // Persist sync metadata in SystemConfig so admin can read it.
      await this.prisma.systemConfig.upsert({
        where: { key: SYNC_LOCK_KEY },
        create: { key: SYNC_LOCK_KEY, value: { lastRunAt: new Date(), fetched, inserted, updated, errors, durationMs } },
        update: { value: { lastRunAt: new Date(), fetched, inserted, updated, errors, durationMs } },
      });

      return { fetched, inserted, updated, errors, durationMs };
    } finally {
      this.syncing = false;
    }
  }

  async lastSync() {
    const r = await this.prisma.systemConfig.findUnique({ where: { key: SYNC_LOCK_KEY } });
    return r?.value ?? null;
  }

  isSyncing() { return this.syncing; }

  /** Convert Angel One scrip row into our Instrument shape. Returns null on bad rows. */
  private normalise = (s: RawScrip): Prisma.InstrumentCreateInput | null => {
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
    const tickSize = Number(s.tick_size ?? 5) / 100; // SmartAPI gives in paise units
    let expiry: Date | null = null;
    if (s.expiry && typeof s.expiry === 'string' && s.expiry.length >= 7) {
      const d = new Date(s.expiry);
      if (!isNaN(d.getTime())) expiry = d;
    }
    const strike = s.strike != null && Number(s.strike) > 0 ? Number(s.strike) / 100 : null;
    const optionType = ['CE', 'PE'].includes(instrumentType) || /[CP]E$/.test(s.symbol) ? (s.symbol.endsWith('CE') ? 'CE' : s.symbol.endsWith('PE') ? 'PE' : null) : null;

    return {
      token: String(s.token),
      symbol: s.symbol,
      name: s.name ?? null,
      exchange, segment, instrumentType,
      lotSize, tickSize, expiry, strike, optionType,
      whitelisted: false,
    };
  };
}
