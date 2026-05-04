import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// CJS package — keep types loose.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { SmartAPI, WebSocketV2 } = require('smartapi-javascript');

export type Tick = {
  token: string;
  exchange: number;
  ltp: number;
  ts: number;
  volume?: number;
  oi?: number;
};

type TickListener = (t: Tick) => void;

const ACTION = { Subscribe: 1, Unsubscribe: 0 };
const MODE = { LTP: 1, Quote: 2, SnapQuote: 3, Depth: 4 };

// SmartAPI exchangeType constants — port from capitalcurv-backend smart-stream.service.ts:34-42
export const EXCHANGE_TYPE = { NSE_CM: 1, NFO: 2, BSE_CM: 3, BFO: 4, MCX: 5, NCX: 7, CDE: 13 } as const;

const SESSION_KEY = 'smartapi:session';
// Refresh tokens 1h before nominal 23h expiry
const SESSION_TTL_MS = 23 * 60 * 60 * 1000;
const REFRESH_BEFORE_MS = 60 * 60 * 1000;
const SUB_SYNC_INTERVAL_MS = 5_000;

const DEFAULT_SUBSCRIPTIONS: Array<{ exchangeType: number; tokens: string[] }> = [
  // NSE indices: NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, INDIAVIX
  { exchangeType: EXCHANGE_TYPE.NSE_CM, tokens: ['99926000', '99926009', '99926037', '99926074', '99926017'] },
  // BSE indices: SENSEX, BANKEX
  { exchangeType: EXCHANGE_TYPE.BSE_CM, tokens: ['99919000', '99919012'] },
];

type StoredSession = {
  jwtToken: string;
  feedToken: string;
  refreshToken: string;
  clientCode: string;
  fetchedAt: number;
  expiresAt: number;
};

@Injectable()
export class SmartApiService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(SmartApiService.name);
  private smart: any | null = null;
  private ws: any | null = null;
  private session: StoredSession | null = null;
  private listeners = new Set<TickListener>();
  /** exchangeType -> set of subscribed tokens (deduplicated, dependable across reconnects) */
  private subs = new Map<number, Set<string>>();
  /** What's actually been sent to the broker WS — kept in sync with `subs` by the sync loop. */
  private acked = new Map<number, Set<string>>();
  private mockTimer: NodeJS.Timeout | null = null;
  private syncTimer: NodeJS.Timeout | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private wsConnected = false;
  private corrId = 0;
  private lastTickAt: number | null = null;
  private connectedAt: number | null = null;
  private mode: 'live' | 'mock' | 'down' = 'down';
  private loginPromise: Promise<void> | null = null;

  constructor(private prisma: PrismaService) {}

  status() {
    const subbedCount = Array.from(this.subs.values()).reduce((n, s) => n + s.size, 0);
    const stale = this.lastTickAt ? Date.now() - this.lastTickAt : null;
    return {
      mode: this.mode,
      wsConnected: this.wsConnected,
      connectedAt: this.connectedAt,
      lastTickAt: this.lastTickAt,
      lastTickAgoMs: stale,
      subscriptions: subbedCount,
      hasFeedToken: !!this.session?.feedToken,
      sessionExpiresIn: this.session ? Math.max(0, this.session.expiresAt - Date.now()) : null,
    };
  }

  async onModuleInit() {
    if (!process.env.SMARTAPI_KEY) {
      this.log.warn('SMARTAPI_KEY not set — running in mock-tick mode');
      this.startMockTicker();
      return;
    }

    // Try to restore a persisted session first so dev restarts don't re-login.
    const restored = await this.loadSession();
    if (restored && restored.expiresAt - REFRESH_BEFORE_MS > Date.now()) {
      this.session = restored;
      this.log.log(`SmartAPI session restored (expires in ${Math.round((restored.expiresAt - Date.now()) / 60_000)}m)`);
      try { await this.openWs(); }
      catch (err) {
        this.log.warn(`restored session WS connect failed (${(err as Error).message}) — re-login`);
        await this.ensureLoggedIn(true).catch(() => this.startMockTicker());
      }
    } else {
      await this.ensureLoggedIn(true).catch((err) => {
        this.log.error(`SmartAPI login failed: ${err.message} — falling back to mock`);
        this.startMockTicker();
      });
    }

    // Background refresh: poke `ensureLoggedIn(false)` every 30 minutes — it's a no-op until expiry-window.
    this.refreshTimer = setInterval(() => {
      this.ensureLoggedIn(false).catch((e) => this.log.warn(`scheduled refresh failed: ${e.message}`));
    }, 30 * 60 * 1000);

    // Subscription reconciliation loop (port of capitalcurv smart-stream sync, 5s)
    this.syncTimer = setInterval(() => this.reconcileSubscriptions(), SUB_SYNC_INTERVAL_MS);
  }

  onModuleDestroy() {
    if (this.mockTimer) clearInterval(this.mockTimer);
    if (this.syncTimer) clearInterval(this.syncTimer);
    if (this.refreshTimer) clearInterval(this.refreshTimer);
    try { this.ws?.close?.(); } catch { /* ignore */ }
  }

  onTick(fn: TickListener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Subscribe to a list of instruments. Idempotent; the sync loop handles delivery. */
  subscribe(exchangeType: number, tokens: string[], _mode: number = MODE.LTP) {
    let set = this.subs.get(exchangeType);
    if (!set) { set = new Set(); this.subs.set(exchangeType, set); }
    tokens.forEach((t) => t && set!.add(t));
    // Best-effort immediate flush (the periodic sync is the source of truth)
    this.reconcileSubscriptions();
  }

  unsubscribe(exchangeType: number, tokens: string[], _mode: number = MODE.LTP) {
    const set = this.subs.get(exchangeType);
    if (!set) return;
    tokens.forEach((t) => set.delete(t));
    this.reconcileSubscriptions();
  }

  // ───────────────────── subscription reconciliation ─────────────────────

  /**
   * Diff `subs` (desired) vs `acked` (sent to broker) and issue subscribe/unsubscribe
   * calls for the delta. Runs every SUB_SYNC_INTERVAL_MS plus on every subscribe()/
   * unsubscribe() call. Cluster-safe-ish: every replica runs its own reconciliation
   * but the broker dedupes by token.
   */
  private reconcileSubscriptions() {
    if (!this.wsConnected || !this.ws) return;
    for (const [exchangeType, want] of this.subs.entries()) {
      const have = this.acked.get(exchangeType) ?? new Set<string>();
      const toAdd = Array.from(want).filter((t) => !have.has(t));
      const toRemove = Array.from(have).filter((t) => !want.has(t));
      if (toAdd.length) {
        try {
          this.ws.fetchData({
            correlationID: `sub_${++this.corrId}`,
            action: ACTION.Subscribe,
            mode: MODE.LTP,
            exchangeType,
            tokens: toAdd,
          });
          toAdd.forEach((t) => have.add(t));
        } catch (e) {
          this.log.warn(`subscribe(${exchangeType}, ${toAdd.length}) failed: ${(e as Error).message}`);
        }
      }
      if (toRemove.length) {
        try {
          this.ws.fetchData({
            correlationID: `unsub_${++this.corrId}`,
            action: ACTION.Unsubscribe,
            mode: MODE.LTP,
            exchangeType,
            tokens: toRemove,
          });
          toRemove.forEach((t) => have.delete(t));
        } catch (e) {
          this.log.warn(`unsubscribe(${exchangeType}, ${toRemove.length}) failed: ${(e as Error).message}`);
        }
      }
      this.acked.set(exchangeType, have);
    }
  }

  // ───────────────────── login / refresh / persist ─────────────────────

  /**
   * Concurrency-safe login. If a session exists and isn't near expiry (and `force`
   * is false) it's a no-op. Multiple concurrent callers join the same loginPromise.
   */
  private async ensureLoggedIn(force: boolean): Promise<void> {
    if (this.loginPromise) return this.loginPromise;
    if (!force && this.session && this.session.expiresAt - REFRESH_BEFORE_MS > Date.now()) return;
    this.loginPromise = (async () => {
      try {
        await this.loginAndConnect();
      } finally {
        this.loginPromise = null;
      }
    })();
    return this.loginPromise;
  }

  private async loginAndConnect() {
    this.smart = new SmartAPI({ api_key: process.env.SMARTAPI_KEY });
    const totp = await this.currentTotp();
    const resp = await this.smart.generateSession(
      process.env.SMARTAPI_CLIENT_CODE,
      process.env.SMARTAPI_PASSWORD,
      totp,
    );
    if (!resp?.status || !resp?.data) {
      throw new Error(`generateSession rejected: ${resp?.message ?? JSON.stringify(resp)}`);
    }
    let feedToken = resp.data.feedToken as string | null;
    if (!feedToken) {
      try {
        feedToken = (await this.smart.getfeedToken?.()) ?? (await this.smart.feedToken?.());
      } catch { /* ignore */ }
    }
    if (!feedToken) throw new Error('feed token missing from login response');

    const now = Date.now();
    this.session = {
      jwtToken: resp.data.jwtToken,
      refreshToken: resp.data.refreshToken,
      feedToken,
      clientCode: process.env.SMARTAPI_CLIENT_CODE!,
      fetchedAt: now,
      expiresAt: now + SESSION_TTL_MS,
    };
    await this.persistSession(this.session);
    this.log.log('SmartAPI session established');

    // Reset acked so the sync loop re-subscribes everything on the new socket
    this.acked.clear();
    await this.openWs();
  }

  private async openWs() {
    if (!this.session) return;
    if (this.ws) { try { this.ws.close?.(); } catch { /* ignore */ } }

    // smartapi-javascript@1.0.27 expects param `feedtype` (NOT `feedtoken`)
    this.ws = new WebSocketV2({
      jwttoken: this.session.jwtToken,
      apikey: process.env.SMARTAPI_KEY!,
      clientcode: this.session.clientCode,
      feedtype: this.session.feedToken,
    });

    this.ws.on('tick', (data: any) => this.handleTick(data));
    // SDK is sparse — close/error events depend on version; wrap defensively
    try {
      this.ws.on?.('close', () => { this.wsConnected = false; this.log.warn('SmartAPI WS closed'); });
      this.ws.on?.('error', (e: any) => this.log.warn(`SmartAPI WS error: ${e?.message ?? e}`));
    } catch { /* ignore */ }

    try {
      await this.ws.connect();
      this.wsConnected = true;
      this.connectedAt = Date.now();
      this.mode = 'live';
      this.log.log('SmartAPI Smart Stream WS V2 connected');

      // Seed the desired set + let the reconciler push everything
      DEFAULT_SUBSCRIPTIONS.forEach((s) => {
        const set = this.subs.get(s.exchangeType) ?? new Set<string>();
        s.tokens.forEach((t) => set.add(t));
        this.subs.set(s.exchangeType, set);
      });
      this.reconcileSubscriptions();
    } catch (err) {
      this.wsConnected = false;
      this.log.error(`WS connect failed: ${(err as Error).message ?? err}`);
      throw err;
    }
  }

  private handleTick(payload: any) {
    const ticks: any[] = Array.isArray(payload) ? payload : [payload];
    for (const raw of ticks) {
      const tokenStr = typeof raw === 'string' ? '' : String(raw.token ?? '').replace(/"/g, '').trim();
      const ltpRaw = typeof raw === 'string' ? 0 : Number(raw.last_traded_price ?? 0);
      const exchange = typeof raw === 'string' ? 1 : Number(raw.exchange_type ?? 1);
      if (!tokenStr || !ltpRaw) continue;
      const tick: Tick = {
        token: tokenStr,
        exchange,
        ltp: ltpRaw / 100, // SmartAPI ticks are in paise — port from capitalcurv smart-stream.service.ts:347
        volume: raw.vol_traded != null ? Number(raw.vol_traded) : undefined,
        oi: raw.open_interest != null ? Number(raw.open_interest) : undefined,
        ts: Date.now(),
      };
      this.lastTickAt = tick.ts;
      this.listeners.forEach((fn) => { try { fn(tick); } catch { /* listener err */ } });
    }
  }

  /** Generate current TOTP from SMARTAPI_TOTP_SECRET using otplib. */
  private async currentTotp(): Promise<string> {
    if (!process.env.SMARTAPI_TOTP_SECRET) throw new Error('SMARTAPI_TOTP_SECRET missing');
    const { authenticator } = await import('otplib');
    return authenticator.generate(process.env.SMARTAPI_TOTP_SECRET);
  }

  // ───────────────────── session persistence (SystemConfig) ─────────────────────

  private async loadSession(): Promise<StoredSession | null> {
    const row = await this.prisma.systemConfig.findUnique({ where: { key: SESSION_KEY } }).catch(() => null);
    if (!row?.value) return null;
    const v = row.value as any;
    if (!v.jwtToken || !v.feedToken || !v.expiresAt) return null;
    return v as StoredSession;
  }

  private async persistSession(s: StoredSession) {
    try {
      await this.prisma.systemConfig.upsert({
        where: { key: SESSION_KEY },
        create: { key: SESSION_KEY, value: s as any },
        update: { value: s as any },
      });
    } catch (e) {
      this.log.warn(`persist session failed: ${(e as Error).message}`);
    }
  }

  // ───────────────────── mock fallback ─────────────────────

  private startMockTicker() {
    if (this.mockTimer) return;
    this.mode = 'mock';
    this.connectedAt = Date.now();
    const symbols = [
      { token: '99926000', base: 24800 }, // Nifty
      { token: '99926009', base: 51200 }, // BankNifty
      { token: '2885', base: 2950 },      // Reliance
    ];
    this.mockTimer = setInterval(() => {
      for (const s of symbols) {
        const ltp = s.base + (Math.random() - 0.5) * (s.base * 0.001);
        const t: Tick = { token: s.token, exchange: 1, ltp: Number(ltp.toFixed(2)), ts: Date.now() };
        this.lastTickAt = t.ts;
        this.listeners.forEach((fn) => fn(t));
      }
    }, 1000);
  }
}
