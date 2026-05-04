import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
// `smartapi-javascript` ships CJS only; require to keep types loose.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { SmartAPI, WebSocketV2 } = require('smartapi-javascript');

export type Tick = {
  token: string;
  exchange: number;
  ltp: number;
  ts: number;
  volume?: number;
};

type TickListener = (t: Tick) => void;

@Injectable()
export class SmartApiService implements OnModuleInit {
  private readonly log = new Logger(SmartApiService.name);
  private smart: any | null = null;
  private ws: any | null = null;
  private session: { jwtToken: string; feedToken: string; clientCode: string } | null = null;
  private listeners = new Set<TickListener>();
  private subs = new Map<number, Set<string>>(); // exchangeType -> tokens

  async onModuleInit() {
    if (!process.env.SMARTAPI_KEY) {
      this.log.warn('SMARTAPI_KEY not set — tick gateway running in mock mode');
      this.startMockTicker();
      return;
    }
    try {
      await this.connect();
    } catch (err) {
      this.log.error(`SmartAPI connect failed: ${(err as Error).message}`);
      this.startMockTicker();
    }
  }

  onTick(fn: TickListener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribe(exchangeType: number, tokens: string[]) {
    let set = this.subs.get(exchangeType);
    if (!set) {
      set = new Set();
      this.subs.set(exchangeType, set);
    }
    tokens.forEach((t) => set!.add(t));
    if (this.ws) {
      this.ws.subscribe([{ exchangeType, tokens }]);
    }
  }

  private async connect() {
    this.smart = new SmartAPI({ api_key: process.env.SMARTAPI_KEY });
    const totp = await this.currentTotp();
    const session = await this.smart.generateSession(
      process.env.SMARTAPI_CLIENT_CODE,
      process.env.SMARTAPI_PASSWORD,
      totp,
    );
    if (!session?.data) throw new Error('SmartAPI session response invalid');
    this.session = {
      jwtToken: session.data.jwtToken,
      feedToken: session.data.feedToken,
      clientCode: process.env.SMARTAPI_CLIENT_CODE!,
    };
    this.log.log('SmartAPI session established');
    await this.openWs();
  }

  private async openWs() {
    if (!this.session) return;
    this.ws = new WebSocketV2({
      jwttoken: this.session.jwtToken,
      apikey: process.env.SMARTAPI_KEY!,
      clientcode: this.session.clientCode,
      feedtoken: this.session.feedToken,
    });

    this.ws.connect()
      .then(() => {
        this.log.log('SmartAPI WS V2 connected');
        // Default subs: Nifty 50 spot (NSE token 99926000), BankNifty (99926009)
        const defaults = [
          { exchangeType: 1, tokens: ['99926000', '99926009'] },
        ];
        defaults.forEach((d) => this.subscribe(d.exchangeType, d.tokens));

        this.ws.on('tick', (data: any) => this.handleTick(data));
        this.ws.on('error', (e: any) => this.log.error(`WS error: ${e?.message ?? e}`));
        this.ws.on('close', () => {
          this.log.warn('WS closed — reconnecting in 3s');
          setTimeout(() => this.openWs().catch(() => {}), 3000);
        });
      })
      .catch((err: Error) => {
        this.log.error(`WS connect failed: ${err.message}`);
        setTimeout(() => this.openWs().catch(() => {}), 5000);
      });
  }

  private handleTick(payload: any) {
    const ticks: any[] = Array.isArray(payload) ? payload : [payload];
    for (const raw of ticks) {
      const t: Tick = {
        token: String(raw.token ?? raw.tk ?? ''),
        exchange: Number(raw.exchange_type ?? raw.e ?? 1),
        ltp: Number(raw.last_traded_price ?? raw.ltp ?? 0) / 100, // SmartAPI sends in paise
        volume: raw.volume_trade_for_the_day,
        ts: Date.now(),
      };
      if (t.token && t.ltp) this.listeners.forEach((fn) => fn(t));
    }
  }

  /** Replace with proper TOTP from `otplib` using SMARTAPI_TOTP_SECRET. */
  private async currentTotp(): Promise<string> {
    if (!process.env.SMARTAPI_TOTP_SECRET) throw new Error('SMARTAPI_TOTP_SECRET missing');
    const { authenticator } = await import('otplib').catch(() => ({ authenticator: null as any }));
    if (!authenticator) throw new Error('Install `otplib` to generate TOTP');
    return authenticator.generate(process.env.SMARTAPI_TOTP_SECRET);
  }

  private startMockTicker() {
    const symbols = [
      { token: '99926000', base: 24800 }, // Nifty
      { token: '99926009', base: 51200 }, // BankNifty
      { token: '2885', base: 2950 },      // Reliance
    ];
    setInterval(() => {
      for (const s of symbols) {
        const ltp = s.base + (Math.random() - 0.5) * (s.base * 0.001);
        this.listeners.forEach((fn) =>
          fn({ token: s.token, exchange: 1, ltp: Number(ltp.toFixed(2)), ts: Date.now() }),
        );
      }
    }, 1000);
  }
}
