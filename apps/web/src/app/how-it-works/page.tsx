import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

const STEPS = [
  { n: '01', t: 'Pick your challenge', d: 'Choose Starter, Pro, Elite, or Instant Funded. Pay one-time. No subscriptions, no resets.', icon: '⚡' },
  { n: '02', t: 'Verify your KYC', d: 'PAN + Aadhaar + bank + selfie liveness via Hyperverge. Required before any payout.', icon: '🪪' },
  { n: '03', t: 'Cool off 48 hours', d: 'Mandatory cooling period before trading begins. Use it to read the rules carefully.', icon: '⏳' },
  { n: '04', t: 'Trade the simulator', d: 'Real-time NSE/BSE prices via Angel One SmartAPI. Your fills are simulated; the prices are not.', icon: '📈' },
  { n: '05', t: 'Pass the steps', d: 'Hit the profit targets without breaking the strict drawdown / consistency / hedge rules.', icon: '🎯' },
  { n: '06', t: 'Get funded', d: 'Earn up to 80% of simulated profits in real INR. Payouts via RazorpayX every 21 days.', icon: '💰' },
];

const FAQ = [
  ['Is this real trading?', 'No — every fill is simulated against live market prices. You never risk real capital.'],
  ['What if I fail?', 'Account is closed. You can buy a new challenge any time. We don\'t sell resets.'],
  ['Can I run bots?', 'No. Algorithmic trading is forbidden and detected automatically (latency variance + behavioural biometrics).'],
  ['How fast are payouts?', 'After approval, funds reach your bank within 48 hours via RazorpayX IMPS.'],
];

export default function HowItWorksPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h1 className="text-5xl font-bold text-center">How it works</h1>
        <p className="text-ink-dim text-center mt-3 max-w-2xl mx-auto">Six clear steps from sign-up to first payout. The simulator runs on real Angel One ticks; the rules run server-side and don't bend.</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {STEPS.map((s) => (
            <div key={s.n} className="card p-6">
              <div className="flex items-center justify-between">
                <span className="text-3xl">{s.icon}</span>
                <span className="text-brand text-xs font-mono">{s.n}</span>
              </div>
              <h3 className="text-lg font-semibold mt-4">{s.t}</h3>
              <p className="text-ink-dim text-sm mt-2">{s.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <h2 className="text-3xl font-bold mb-8">Common questions</h2>
          <div className="space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="card p-5 group">
                <summary className="cursor-pointer font-medium flex justify-between">{q}<span className="text-ink-mute group-open:rotate-180 transition">⌄</span></summary>
                <p className="text-ink-dim mt-3">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/plans" className="btn-primary text-base px-6 py-3">Browse plans</Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
