import Link from 'next/link';

const STEPS = [
  ['1', 'Pick your challenge', 'Choose the plan that matches your trading style.'],
  ['2', 'Complete KYC', 'PAN, Aadhaar, bank, selfie. ~5 minutes.'],
  ['3', '48-hour cooling period', 'Read the rules carefully before trading begins.'],
  ['4', 'Trade & pass', 'Hit profit targets, respect drawdown.'],
  ['5', 'Get funded & withdraw', 'Earn up to 80% profit split via RazorpayX.'],
];

export default function Welcome() {
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="w-full max-w-2xl card p-10">
        <div className="text-center">
          <h1 className="text-4xl font-bold">Welcome to EzFunded 👋</h1>
          <p className="text-ink-dim mt-3">Here's what happens next.</p>
        </div>
        <ol className="mt-8 space-y-3">
          {STEPS.map(([n, t, d]) => (
            <li key={n} className="flex gap-4 items-start bg-bg-soft px-4 py-3 rounded">
              <span className="h-7 w-7 rounded-full bg-brand text-white grid place-items-center text-xs font-bold">{n}</span>
              <div>
                <div className="font-medium">{t}</div>
                <div className="text-xs text-ink-dim">{d}</div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex justify-end gap-3">
          <Link href="/plans" className="btn-ghost">Browse plans</Link>
          <Link href="/kyc" className="btn-primary">Start KYC →</Link>
        </div>
      </div>
    </div>
  );
}
