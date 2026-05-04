import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PlanCard } from '@/components/PlanCard';
import { Empty } from '@/components/PageKit';
import { serverGet } from '@/lib/server-fetch';
import { ApiPlan } from '@/lib/plans';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const plans = (await serverGet<ApiPlan[]>('/plans', { revalidate: 30 })) ?? [];
  return (
    <>
      <Nav />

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
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">How it works</h2>
          <p className="text-ink-dim mt-2">Three steps from challenge to payout.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: '01', t: 'Choose your challenge', d: 'Pick a plan that matches your style. Pay once. No subscriptions, no resets.' },
            { n: '02', t: 'Pass the evaluation', d: 'Hit profit targets. Respect drawdown. Trade with discipline on live NSE data.' },
            { n: '03', t: 'Get funded & withdraw', d: 'Earn up to 80% of simulated profits in real INR. Payouts every 21 days.' },
          ].map((s) => (
            <div key={s.n} className="card p-6">
              <div className="text-brand text-sm font-mono">{s.n}</div>
              <h3 className="text-xl font-semibold mt-2">{s.t}</h3>
              <p className="text-ink-dim mt-2">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-bg-line">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold">Pick your account</h2>
        </div>
        {plans.length === 0 ? (
          <Empty title="Plans coming soon"
            hint="The team will publish the catalogue shortly. Check back or get notified."
            cta={{ href: '/contact', label: 'Notify me' }} />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((p, i) => <PlanCard key={p.id} plan={p} highlight={i === 1} />)}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
