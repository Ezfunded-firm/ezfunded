import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PlanCard } from '@/components/PlanCard';
import { PLANS } from '@/lib/plans';

export default function Home() {
  return (
    <>
      <Nav />

      {/* HERO */}
      <section className="relative overflow-hidden bg-hero-grad">
        <div className="mx-auto max-w-7xl px-6 pt-24 pb-32 text-center">
          <span className="chip mb-6">Live on Angel One SmartAPI · NSE/BSE realtime</span>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight">
            Trade like a pro.<br />
            <span className="bg-gradient-to-r from-brand to-brand-alt bg-clip-text text-transparent">
              Get funded for it.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-ink-dim text-lg">
            Pass our skill-based challenge on a real-time simulated trading account. Hit the targets, follow the rules,
            and earn up to 80% profit split — paid in INR, no real-money risk to you.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/plans" className="btn-primary text-base px-6 py-3">Get Funded Today</Link>
            <Link href="/rules" className="btn-ghost text-base px-6 py-3">View Trading Rules</Link>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto text-sm">
            {[
              ['₹5L', 'Max account size'],
              ['80%', 'Top profit split'],
              ['T+2', 'Payout cycle'],
              ['Live', 'NSE market data'],
            ].map(([v, l]) => (
              <div key={l} className="card p-4">
                <div className="text-2xl font-bold text-brand">{v}</div>
                <div className="text-ink-mute text-xs mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">How it works</h2>
          <p className="text-ink-dim mt-2">Three steps from challenge to payout.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: '01', t: 'Choose your challenge', d: 'Pick a plan that matches your style. Pay once. No subscriptions, no resets.' },
            { n: '02', t: 'Pass the evaluation', d: 'Hit profit targets. Respect drawdown. Trade with discipline on live NSE data.' },
            { n: '03', t: 'Get funded & withdraw', d: 'Earn up to 80% of simulated profits in real INR. Payouts every 14 days.' },
          ].map((s) => (
            <div key={s.n} className="card p-6">
              <div className="text-brand text-sm font-mono">{s.n}</div>
              <h3 className="text-xl font-semibold mt-2">{s.t}</h3>
              <p className="text-ink-dim mt-2">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PLANS */}
      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-bg-line">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">Pick your account</h2>
          <p className="text-ink-dim mt-2">All plans run on the same strict, server-enforced rules.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((p) => <PlanCard key={p.code} plan={p} />)}
        </div>
      </section>

      {/* TRUST */}
      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-bg-line">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-4xl font-bold">Built for serious traders, not gamblers.</h2>
            <p className="text-ink-dim mt-4">
              Every account runs on a hardened risk engine — mandatory stop-loss within 15 seconds, max 6 trades a day,
              no overnight positions, and zero tolerance for copy-trading or bots.
            </p>
            <ul className="mt-6 space-y-3 text-ink-dim">
              {[
                'Live NSE/BSE ticks via Angel One SmartAPI',
                'TimescaleDB-backed tick replay for every fill',
                'IP + device fingerprint anti-collusion engine',
                'TDS-compliant payouts via RazorpayX',
              ].map((x) => <li key={x} className="flex gap-2"><span className="text-brand">✓</span>{x}</li>)}
            </ul>
          </div>
          <div className="card p-6 font-mono text-xs">
            <div className="text-ink-mute mb-2">// risk-engine.ts</div>
            <pre className="text-ink-dim leading-relaxed">{`if (order.qty * price > account.equity * 0.01)
  return reject('breach: max risk per trade > 1%');

if (!order.stopLoss && entry.age > 15s)
  return forceExit('breach: SL not set within 15s');

if (account.tradesToday >= 6)
  return reject('breach: daily trade cap');`}</pre>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h2 className="text-4xl font-bold">Ready to prove your edge?</h2>
        <p className="text-ink-dim mt-3">Start the Pro challenge from ₹6,999.</p>
        <Link href="/plans" className="btn-primary mt-8 inline-flex text-base px-6 py-3">Browse Plans</Link>
      </section>

      <Footer />
    </>
  );
}
