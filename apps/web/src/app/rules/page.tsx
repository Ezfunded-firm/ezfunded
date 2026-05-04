import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

const RULES = [
  ['Trading hours', '9:20 AM – 3:20 PM IST'],
  ['Symbol whitelist', 'Top 30 F&O + Nifty/BankNifty/FinNifty options only'],
  ['Mandatory stop-loss', 'Within 15 seconds of entry — auto-rejected otherwise'],
  ['Max risk per trade', '1.0% of account, hard-capped at order entry'],
  ['Max trades per day', '6'],
  ['Max open positions', '3 simultaneously'],
  ['Order rate limit', '15 / minute (token-bucket)'],
  ['Hedging in same symbol', 'Forbidden — net position only'],
  ['News blackout', '15 min around RBI / Fed / CPI / GDP / earnings'],
  ['Overnight positions', 'Forbidden — force square-off at 3:20'],
  ['Slippage tolerance', '0.05% max — anything beyond rejected'],
  ['Algorithmic / bot trading', 'Strictly forbidden — auto-suspend'],
  ['Copy trading', 'Forbidden across accounts — anti-collusion engine active'],
  ['Failure', 'Account closed permanently. No resets, no refunds.'],
];

export default function RulesPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-5xl font-bold">Trading Rules</h1>
        <p className="text-ink-dim mt-3">Server-enforced. Non-negotiable. Same for every plan.</p>

        <div className="card mt-10 divide-y divide-bg-line">
          {RULES.map(([k, v]) => (
            <div key={k} className="flex flex-col md:flex-row md:items-center md:justify-between px-6 py-4">
              <div className="font-medium">{k}</div>
              <div className="text-ink-dim text-sm md:text-right md:max-w-md">{v}</div>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
