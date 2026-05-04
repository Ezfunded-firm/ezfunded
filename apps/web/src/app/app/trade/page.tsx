'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { createChart, CrosshairMode, IChartApi, ISeriesApi, Time } from 'lightweight-charts';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

const WS = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
type Tick = { token: string; ltp: number; ts: number };
type Instrument = { token: string; symbol: string; exchange: string; lotSize: number; tickSize: number };

export default function TerminalPage() {
  const { data: instrumentsPage } = useApi<{ rows: Instrument[] }>('/instruments?limit=20');
  const watchlist = instrumentsPage?.rows ?? [];
  const { data: accounts } = useApi<any[]>('/accounts');
  const account = accounts?.find((a) => a.status === 'ACTIVE') ?? accounts?.[0];

  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [ticks, setTicks] = useState<Record<string, Tick>>({});

  useEffect(() => {
    if (!activeToken && watchlist.length) setActiveToken(watchlist[0].token);
  }, [watchlist, activeToken]);

  useEffect(() => {
    const s: Socket = io(`${WS}/ticks`, { transports: ['websocket'], withCredentials: true });
    s.on('tick', (t: Tick) => setTicks((p) => ({ ...p, [t.token]: t })));
    return () => { s.disconnect(); };
  }, []);

  return (
    <div className="grid grid-cols-[260px_1fr_320px] h-[calc(100vh-0px)]">
      <Watchlist watchlist={watchlist} activeToken={activeToken} ticks={ticks} onPick={setActiveToken} />
      <Center activeToken={activeToken} watchlist={watchlist} ticks={ticks} />
      <OrderPanel account={account} activeToken={activeToken} watchlist={watchlist} tick={activeToken ? ticks[activeToken] : undefined} />
    </div>
  );
}

function Watchlist({ watchlist, activeToken, ticks, onPick }: { watchlist: Instrument[]; activeToken: string | null; ticks: Record<string, Tick>; onPick: (t: string) => void }) {
  return (
    <div className="border-r border-bg-line bg-bg-soft overflow-y-auto">
      <div className="px-4 py-3 border-b border-bg-line">
        <input className="input h-8 text-xs" placeholder="Search symbols…" />
      </div>
      {watchlist.length === 0 && <div className="p-4 text-xs text-ink-mute">Admin must whitelist instruments.</div>}
      {watchlist.map((s) => {
        const t = ticks[s.token];
        const active = activeToken === s.token;
        return (
          <button key={s.token} onClick={() => onPick(s.token)}
            className={`w-full text-left px-4 py-3 border-b border-bg-line/40 flex items-center justify-between hover:bg-bg-card ${active ? 'bg-bg-card' : ''}`}>
            <div>
              <div className="text-sm font-medium">{s.symbol}</div>
              <div className="text-[10px] text-ink-mute">{s.exchange}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-mono">{t ? t.ltp.toFixed(2) : '—'}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Center({ activeToken, watchlist, ticks }: { activeToken: string | null; watchlist: Instrument[]; ticks: Record<string, Tick> }) {
  const sym = useMemo(() => watchlist.find((s) => s.token === activeToken), [activeToken, watchlist]);
  const tick = activeToken ? ticks[activeToken] : undefined;
  return (
    <div className="flex flex-col min-w-0">
      <div className="flex items-center justify-between px-6 py-3 border-b border-bg-line bg-bg-soft">
        <div className="flex items-center gap-4">
          <div>
            <div className="font-semibold">{sym?.symbol ?? '—'}</div>
            <div className="text-[10px] text-ink-mute">{sym?.exchange} · Token {sym?.token}</div>
          </div>
          {tick && <div className="text-2xl font-bold font-mono">{tick.ltp.toFixed(2)}</div>}
        </div>
      </div>
      <Chart token={activeToken} tick={tick} />
    </div>
  );
}

function Chart({ token, tick }: { token: string | null; tick?: Tick }) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  useEffect(() => {
    if (!ref.current || !token) return;
    const chart = createChart(ref.current, {
      layout: { background: { color: '#0a0c12' }, textColor: '#9aa3b8' },
      grid: { vertLines: { color: '#1f2532' }, horzLines: { color: '#1f2532' } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1f2532' },
      timeScale: { borderColor: '#1f2532', timeVisible: true },
      width: ref.current.clientWidth, height: ref.current.clientHeight,
    });
    const series = chart.addAreaSeries({
      lineColor: '#7c5cff', topColor: 'rgba(124,92,255,0.4)', bottomColor: 'rgba(124,92,255,0.02)',
    });
    chartRef.current = chart; seriesRef.current = series;
    const onResize = () => ref.current && chart.applyOptions({ width: ref.current.clientWidth, height: ref.current.clientHeight });
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.remove(); };
  }, [token]);

  useEffect(() => {
    if (!tick || !seriesRef.current) return;
    seriesRef.current.update({ time: Math.floor(tick.ts / 1000) as Time, value: tick.ltp });
  }, [tick]);

  return <div ref={ref} className="flex-1 min-h-0" />;
}

function OrderPanel({ account, activeToken, watchlist, tick }: { account: any; activeToken: string | null; watchlist: Instrument[]; tick?: Tick }) {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'SL'>('MARKET');
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState('');
  const [sl, setSl] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const ltp = tick?.ltp ?? 0;

  async function place(e: React.FormEvent) {
    e.preventDefault();
    if (!account || !activeToken) { setMsg('No active account or instrument'); return; }
    setBusy(true); setMsg(null);
    try {
      const order = await api.post('/orders', {
        accountId: account.id,
        instrumentToken: activeToken,
        side, type: orderType,
        qty: Number(qty),
        price: orderType === 'MARKET' ? undefined : Number(price),
        triggerPrice: orderType === 'SL' ? Number(price) : undefined,
        stopLoss: Number(sl),
      });
      setMsg(`Order ${order.id} ${order.status}`);
    } catch (err: any) {
      setMsg(err?.body?.reason ?? err?.message ?? 'Order failed');
    } finally { setBusy(false); }
  }

  return (
    <div className="border-l border-bg-line bg-bg-soft p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => setSide('BUY')}
          className={`py-2 rounded font-semibold ${side === 'BUY' ? 'bg-bull text-white' : 'bg-bg-card text-ink-dim'}`}>BUY</button>
        <button onClick={() => setSide('SELL')}
          className={`py-2 rounded font-semibold ${side === 'SELL' ? 'bg-bear text-white' : 'bg-bg-card text-ink-dim'}`}>SELL</button>
      </div>
      {!account && <div className="text-xs text-bear">No active account — buy a challenge first.</div>}
      <div className="text-xs text-ink-mute">Token <span className="text-ink">{activeToken ?? '—'}</span> · LTP <span className="text-ink font-mono">{ltp.toFixed(2)}</span></div>

      <div className="flex gap-1 text-xs">
        {(['MARKET', 'LIMIT', 'SL'] as const).map((t) => (
          <button key={t} onClick={() => setOrderType(t)}
            className={`flex-1 py-1.5 rounded border ${orderType === t ? 'border-brand text-ink' : 'border-bg-line text-ink-mute'}`}>{t}</button>
        ))}
      </div>

      <form onSubmit={place} className="flex flex-col gap-3">
        <Field label="Quantity" value={qty} onChange={setQty} />
        {orderType !== 'MARKET' && <Field label={orderType === 'SL' ? 'Trigger Price' : 'Price'} value={price} onChange={setPrice} placeholder={ltp.toFixed(2)} />}
        <Field label="Stop Loss (mandatory)" value={sl} onChange={setSl} placeholder={(ltp * 0.99).toFixed(2)} />

        <button disabled={busy || !account || !activeToken} className={`mt-2 py-3 rounded font-semibold text-white ${side === 'BUY' ? 'bg-bull' : 'bg-bear'} hover:opacity-90 disabled:opacity-50`}>
          {busy ? 'Placing…' : `Place ${side} Order`}
        </button>
      </form>

      {msg && <div className="text-xs text-ink-dim mt-2">{msg}</div>}

      <div className="text-[10px] text-ink-mute leading-relaxed mt-auto">
        Server-enforced rules: SL within 15s, max 6 trades/day, no hedge in same symbol, intraday only. Breach = account closed permanently.
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <div className="text-[10px] text-ink-mute uppercase mb-1">{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input font-mono" />
    </label>
  );
}
