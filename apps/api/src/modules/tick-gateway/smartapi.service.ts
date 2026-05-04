import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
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

const DEFAULT_SUBSCRIPTIONS: Array<{ exchangeType: number; tokens: string[] }> = [
  // NSE indices: NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, INDIAVIX
  { exchangeType: 1, tokens: ['99926000', '99926009', '99926037', '99926074', '99926017'] },
  // BSE indices: SENSEX, BANKEX
  { exchangeType: 3, tokens: ['99919000', '99919012'] },
];

@Injectable()
export class SmartApiService implements OnModuleInit {
  private readonly log = new Logger(SmartApiService.name);
  private smart: any | null = null;
  private ws: any | null = null;
  private session: { jwtToken: string; feedToken: string; clientCode: string; refreshToken: string } | null = null;
  private listeners = new Set<TickListener>();
  /** exchangeType -> set of subscribed tokens (deduplicated) */
  private subs = new Map<number, Set<string>>();
  private mockTimer: NodeJS.Timeout | null = null;
  private wsConnected = false;
  private corrId = 0;
  private lastTickAt: number | null = null;
  private connectedAt: number | null = null;
  private mode: 'live' | 'mock' | 'down' = 'down';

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
    };
  }

  async onModuleInit() {
    if (!process.env.SMARTAPI_KEY) {
      this.log.warn('SMARTAPI_KEY not set — running in mock-tick mode');
      this.startMockTicker();
      return;
    }
    try { await this.loginAndConnect(); }
    catch (err) {
      this.log.error(`SmartAPI login failed: ${(err as Error).message} — falling back to mock`);
      this.startMockTicker();
    }
  }

  onTick(fn: TickListener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Subscribe to a list of instruments. Idempotent and replayable on reconnect. */
  subscribe(exchangeType: number, tokens: string[], mode: number = MODE.LTP) {
    let set = this.subs.get(exchangeType);
    if (!set) { set = new Set(); this.subs.set(exchangeType, set); }
    const fresh = tokens.filter((t) => !set!.has(t));
    fresh.forEach((t) => set!.add(t));
    if (this.wsConnected && this.ws && fresh.length > 0) {
      this.ws.fetchData({
        correlationID: `sub_${++this.corrId}`,
        action: ACTION.Subscribe,
        mode,
        exchangeType,
        tokens: fresh,
      });
    }
  }

  unsubscribe(exchangeType: number, tokens: string[], mode: number = MODE.LTP) {
    const set = this.subs.get(exchangeType);
    if (!set) return;
    const present = tokens.filter((t) => set.has(t));
    present.forEach((t) => set.delete(t));
    if (this.wsConnected && this.ws && present.length > 0) {
      this.ws.fetchData({
        correlationID: `unsub_${++this.corrId}`,
        action: ACTION.Unsubscribe,
        mode,
        exchangeType,
        tokens: present,
      });
    }
  }

  /** Re-issue all subscriptions on reconnect. */
  private replaySubscriptions() {
    for (const [exchangeType, tokens] of this.subs.entries()) {
      if (tokens.size === 0) continue;
      this.ws.fetchData({
        correlationID: `replay_${++this.corrId}`,
        action: ACTION.Subscribe,
        mode: MODE.LTP,
        exchangeType,
        tokens: Array.from(tokens),
      });
    }
  }

  // ───────────────────── login + connect ─────────────────────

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
    this.session = {
      jwtToken: resp.data.jwtToken,
      refreshToken: resp.data.refreshToken,
      feedToken: resp.data.feedToken,
      clientCode: process.env.SMARTAPI_CLIENT_CODE!,
    };
    if (!this.session.feedToken) {
      // some accounts return null feedToken on TOTP login; fetch via dedicated REST call
      try {
        const ft = await this.smart.getfeedToken?.() ?? await this.smart.feedToken?.();
        if (ft && typeof ft === 'string') this.session.feedToken = ft;
      } catch { /* ignore — handled below */ }
    }
    if (!this.session.feedToken) throw new Error('feed token missing from login response');
    this.log.log('SmartAPI session established');
    await this.openWs();
  }

  private async openWs() {
    if (!this.session) return;

    // CRITICAL FIX: smartapi-javascript@1.0.27 expects param `feedtype` (not feedtoken)
    this.ws = new WebSocketV2({
      jwttoken: this.session.jwtToken,
      apikey: process.env.SMARTAPI_KEY!,
      clientcode: this.session.clientCode,
      feedtype: this.session.feedToken,
    });

    // The SDK only triggers 'tick' and 'connect' events on the .on() registry.
    this.ws.on('tick', (data: any) => this.handleTick(data));

    try {
      await this.ws.connect();
      this.wsConnected = true;
      this.connectedAt = Date.now();
      this.mode = 'live';
      this.log.log('SmartAPI Smart Stream WS V2 connected');

      // Seed default subscriptions, then replay any from .subscribe() calls made before WS opened.
      DEFAULT_SUBSCRIPTIONS.forEach((s) => this.subscribe(s.exchangeType, s.tokens));
      this.replaySubscriptions();
    } catch (err) {
      this.wsConnected = false;
      this.log.error(`WS connect failed: ${(err as Error).message ?? err}`);
      // Surface to caller; onModuleInit will fall back to mock.
      throw err;
    }
  }

  private handleTick(payload: any) {
    const ticks: any[] = Array.isArray(payload) ? payload : [payload];
    for (const raw of ticks) {
      // SDK returns either parsed object (LTP/Quote/SnapQuote) or wrapped.
      const tokenStr = typeof raw === 'string' ? '' : String(raw.token ?? '').replace(/"/g, '').trim();
      const ltpRaw = typeof raw === 'string' ? 0 : Number(raw.last_traded_price ?? 0);
      const exchange = typeof raw === 'string' ? 1 : Number(raw.exchange_type ?? 1);
      if (!tokenStr || !ltpRaw) continue;
      const tick: Tick = {
        token: tokenStr,
        exchange,
        ltp: ltpRaw / 100, // SmartAPI ticks are in paise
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
        const t = { token: s.token, exchange: 1, ltp: Number(ltp.toFixed(2)), ts: Date.now() };
        this.lastTickAt = t.ts;
        this.listeners.forEach((fn) => fn(t));
      }
    }, 1000);
  }
}
