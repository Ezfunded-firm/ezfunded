'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Empty } from '@/components/PageKit';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
type Row = { handle: string; plan: string; trades: number; pnl: number };

export default function PublicLeaderboard() {
  const [window, setWindow] = useState<'week' | 'month' | 'all'>('all');
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    setRows(null);
    fetch(`${API}/leaderboard?window=${window}&limit=50`).then((r) => r.json()).then(setRows).catch(() => setRows([]));
  }, [window]);

  return (
    <>
      <Nav />
      <section className="mx-auto max-w-4xl px-6 py-20">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold">Leaderboard</h1>
          <p className="text-ink-dim mt-3">Anonymous top performers across funded accounts.</p>
        </div>
        <div className="flex justify-center gap-2 mb-8">
          {(['week', 'month', 'all'] as const).map((w) => (
            <button key={w} onClick={() => setWindow(w)}
              className={`px-4 py-1.5 rounded-full text-sm border ${window === w ? 'border-brand text-ink bg-bg-card' : 'border-bg-line text-ink-dim'}`}>
              {w === 'week' ? 'This week' : w === 'month' ? 'This month' : 'All time'}
            </button>
          ))}
        </div>
        {rows === null ? (
          <div className="text-center text-ink-mute">Loading…</div>
        ) : rows.length === 0 ? (
          <Empty title="No funded traders yet"
            hint="Be the first to pass a challenge and appear here."
            cta={{ href: '/plans', label: 'Start your challenge' }} />
        ) : (
          <ol className="card divide-y divide-bg-line">
            {rows.map((r, i) => (
              <li key={i} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-4">
                  <span className={`text-2xl font-mono w-8 text-right ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-zinc-300' : i === 2 ? 'text-amber-700' : 'text-ink-mute'}`}>{i + 1}</span>
                  <div>
                    <div className="font-medium">{r.handle}</div>
                    <div className="text-xs text-ink-mute">{r.plan} · {r.trades} trades</div>
                  </div>
                </div>
                <div className={`font-mono text-lg ${r.pnl >= 0 ? 'text-bull' : 'text-bear'}`}>
                  {r.pnl >= 0 ? '+' : ''}₹{Math.round(r.pnl).toLocaleString('en-IN')}
                </div>
              </li>
            ))}
          </ol>
        )}
        <p className="text-center text-xs text-ink-mute mt-8">
          Want in? <Link href="/plans" className="text-brand hover:underline">Pick a challenge</Link>.
        </p>
      </section>
      <Footer />
    </>
  );
}
