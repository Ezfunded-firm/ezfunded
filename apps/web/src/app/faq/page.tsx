import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

const FAQS = [
  ['Is this real trading?', 'No. All trading on EzFunded happens on a simulated account fed by live NSE/BSE prices via Angel One SmartAPI. You never risk real capital.'],
  ['How do I get paid?', 'After you pass the challenge and trade your funded account for the minimum days, you can request a payout. We pay your profit split via RazorpayX (UPI / IMPS) within 48 hours of approval.'],
  ['What if I fail?', 'Account is closed permanently. You can buy a new challenge any time. No resets are sold.'],
  ['Can I run algos / bots?', 'No. Algorithmic trading is strictly forbidden and detected automatically.'],
  ['What instruments can I trade?', 'Top 30 F&O stocks plus Nifty 50, BankNifty and FinNifty options. No illiquid instruments.'],
  ['Do you offer KYC?', 'Yes — PAN, Aadhaar, bank verification and video selfie via Hyperverge before any payout.'],
];

export default function FaqPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-5xl font-bold">FAQ</h1>
        <div className="mt-10 space-y-4">
          {FAQS.map(([q, a]) => (
            <details key={q} className="card p-5 group">
              <summary className="cursor-pointer font-medium flex justify-between items-center">
                {q}
                <span className="text-ink-mute group-open:rotate-180 transition">⌄</span>
              </summary>
              <p className="text-ink-dim mt-3">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
