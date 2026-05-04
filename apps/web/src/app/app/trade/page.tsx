'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { createChart, CrosshairMode, IChartApi, ISeriesApi, Time } from 'lightweight-charts';

const WS = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
type Tick = { token: string; ltp: number; ts: number };

const WATCHLIST = [
  { token: '99926000', symbol: 'NIFTY 50', exch: 'NSE' },
  { token: '99926009', symbol: 'NIFTY BANK', exch: 'NSE' },
  { token: '2885', symbol: 'RELIANCE', exch: 'NSE' },
  { token: '11536', symbol: 'TCS', exch: 'NSE' },
  { token: '1333', symbol: 'HDFCBANK', exch: 'NSE' },
];

export default function TerminalPage() {
  const [activeToken, setActiveToken] = useState(WATCHLIST[0].token);
  const [ticks, setTicks] = useState<Record<string, Tick>>({});
  const sockRef = useRef<Socket | null>(null);

  useEffect(() => {
    const s = io(`${WS}/ticks`, { transports: ['websocket'], withCredentials: true });
    s.on('tick', (t: Tick) => setTicks((p) => ({ ...p, [t.token]: t })));
    sockRef.current = s;
    return () => { s.disconnect(); };
  }, []);

  return (
    <div className="grid grid-cols-[260px_1fr_320px] h-[calc(100vh-0px)]">
      <Watchlist activeToken={activeToken} ticks={ticks} onPick={setActiveToken} />
      <Center activeToken={activeToken} ticks={ticks} />
      <OrderPanel activeToken={activeToken} tick={ticks[activeToken]} />
    </div>
  );
}

function Watchlist({ activeToken, ticks, onPick }: { activeToken: string; ticks: Record<string, Tick>; onPick: (t: string) => void }) {
  return (
    <div className="border-r border-bg-line bg-bg-soft overflow-y-auto">
      <div className="px-4 py-3 border-b border-bg-line flex items-center justify-between">
        <input className="input h-8 text-xs" placeholder="Search symbols…" />
      </div>
      {WATCHLIST.map((s) => {
        const t = ticks[s.token];
        const active = activeToken === s.token;
        return (
          <button key={s.token} onClick={() => onPick(s.token)}
            className={`w-full text-left px-4 py-3 border-b border-bg-line/40 flex items-center justify-between hover:bg-bg-card ${active ? 'bg-bg-card' : ''}`}>
            <div>
              <div className="text-sm font-medium">{s.symbol}</div>
              <div className="text-[10px] text-ink-mute">{s.exch}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-mono">{t ? t.ltp.toFixed(2) : '—'}</div>
              <div className="text-[10px] text-bull">+0.42%</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Center({ activeToken, ticks }: { activeToken: string; ticks: Record<string, Tick> }) {
  const sym = useMemo(() => WATCHLIST.find((s) => s.token === activeToken), [activeToken]);
  const tick = ticks[activeToken];
  return (
    <div className="flex flex-col min-w-0">
      <div className="flex items-center justify-between px-6 py-3 border-b border-bg-line bg-bg-soft">
        <div className="flex items-center gap-4">
          <div>
            <div className="font-semibold">{sym?.symbol}</div>
            <div className="text-[10px] text-ink-mute">{sym?.exch} · Token {sym?.token}</div>
          </div>
          {tick && (
            <div className="flex items-center gap-3">
              <div className="text-2xl font-bold font-mono">{tick.ltp.toFixed(2)}</div>
              <span className="chip text-bull border-bull/30">+0.42%</span>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {['1m', '5m', '15m', '1h', '1D'].map((tf) => (
            <button key={tf} className="px-3 py-1 rounded text-xs border border-bg-line hover:border-brand">{tf}</button>
          ))}
        </div>
      </div>
      <Chart token={activeToken} tick={tick} />
      <BottomTabs />
    </div>
  );
}

function Chart({ token, tick }: { token: string; tick?: Tick }) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      layout: { background: { color: '#0a0c12' }, textColor: '#9aa3b8' },
      grid: { vertLines: { color: '#1f2532' }, horzLines: { color: '#1f2532' } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1f2532' },
      timeScale: { borderColor: '#1f2532', timeVisible: true },
      width: ref.current.clientWidth, height: ref.current.clientHeight,
    });
    const series = chart.addAreaSeries({
      lineColor: '#7c5cff',
      topColor: 'rgba(124,92,255,0.4)',
      bottomColor: 'rgba(124,92,255,0.02)',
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

function BottomTabs() {
  const [tab, setTab] = useState(0);
  const tabs = ['Positions (1)', 'Orders (0)', 'Holdings', 'Funds'];
  return (
    <div className="border-t border-bg-line bg-bg-soft h-56 flex flex-col">
      <div className="flex border-b border-bg-line">
        {tabs.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className={`px-4 py-2 text-xs ${tab === i ? 'text-ink border-b-2 border-brand' : 'text-ink-mute'}`}>{t}</button>
        ))}
      </div>
      <div className="overflow-auto">
        {tab === 0 && (
          <table className="w-full text-xs">
            <thead className="text-ink-mute">
              <tr>{['Symbol', 'Side', 'Qty', 'Avg', 'LTP', 'P&L', 'SL', ''].map((h) => <th key={h} className="text-left px-3 py-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              <tr className="border-t border-bg-line/40">
                <td className="px-3 py-2 font-medium">RELIANCE</td>
                <td className="px-3 py-2"><span className="chip text-bull border-bull/30">BUY</span></td>
                <td className="px-3 py-2 font-mono">1</td>
                <td className="px-3 py-2 font-mono">2,948.20</td>
                <td className="px-3 py-2 font-mono">2,953.40</td>
                <td className="px-3 py-2 font-mono text-bull">+₹5.20</td>
                <td className="px-3 py-2 font-mono">2,930.00</td>
                <td className="px-3 py-2"><button className="text-bear">Square off</button></td>
              </tr>
            </tbody>
          </table>
        )}
        {tab === 1 && <div className="p-6 text-center text-ink-mute text-sm">No open orders.</div>}
        {tab === 2 && <div className="p-6 text-center text-ink-mute text-sm">No holdings (intraday only).</div>}
        {tab === 3 && <div className="p-6 text-sm">Available margin: ₹1,95,180 · Used: ₹4,820</div>}
      </div>
    </div>
  );
}

function OrderPanel({ activeToken, tick }: { activeToken: string; tick?: Tick }) {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'SL'>('MARKET');
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState('');
  const [sl, setSl] = useState('');
  const ltp = tick?.ltp ?? 0;

  return (
    <div className="border-l border-bg-line bg-bg-soft p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => setSide('BUY')}
          className={`py-2 rounded font-semibold ${side === 'BUY' ? 'bg-bull text-white' : 'bg-bg-card text-ink-dim'}`}>BUY</button>
        <button onClick={() => setSide('SELL')}
          className={`py-2 rounded font-semibold ${side === 'SELL' ? 'bg-bear text-white' : 'bg-bg-card text-ink-dim'}`}>SELL</button>
      </div>
      <div className="text-xs text-ink-mute">Token <span className="text-ink">{activeToken}</span> · LTP <span className="text-ink font-mono">{ltp.toFixed(2)}</span></div>
      <div className="flex gap-1 text-xs">
        {(['MARKET', 'LIMIT', 'SL'] as const).map((t) => (
          <button key={t} onClick={() => setOrderType(t)}
            className={`flex-1 py-1.5 rounded border ${orderType === t ? 'border-brand text-ink' : 'border-bg-line text-ink-mute'}`}>{t}</button>
        ))}
      </div>
      <Field label="Quantity" value={qty} onChange={setQty} />
      {orderType !== 'MARKET' && <Field label="Price" value={price} onChange={setPrice} placeholder={ltp.toFixed(2)} />}
      <Field label="Stop Loss (mandatory · 15s)" value={sl} onChange={setSl} placeholder={(ltp * 0.99).toFixed(2)} />
      <div className="card p-3 text-xs space-y-1">
        <Row k="Margin required" v="₹4,820" />
        <Row k="Max risk" v="0.4% / 1.0%" />
        <Row k="Trades today" v="3 / 6" />
      </div>
      <button className={`mt-2 py-3 rounded font-semibold text-white ${side === 'BUY' ? 'bg-bull' : 'bg-bear'} hover:opacity-90`}>
        Place {side} Order
      </button>
      <div className="text-[10px] text-ink-mute leading-relaxed">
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
function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span className="text-ink-mute">{k}</span><span className="font-mono">{v}</span></div>;
}
