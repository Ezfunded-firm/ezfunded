import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

export const metadata = { title: 'Terms & Conditions · EzFunded' };

const SECTIONS: [string, string][] = [
  ['1. Nature of the platform', `EzFunded is a paid skill-assessment service. The platform provides a simulated trading environment fed by real-time NSE/BSE market data via Angel One SmartAPI. No contract for the sale or purchase of any security is created on this platform. EzFunded is not a stock-broker, investment adviser, or portfolio manager.`],
  ['2. Eligibility', `You must be 18 years or older, an Indian resident, and hold a valid PAN and Aadhaar to use the platform. You may operate only one account. Multiple accounts using the same PAN, Aadhaar, bank account, or device fingerprint will be suspended.`],
  ['3. Challenge fees', `Challenge fees are inclusive or exclusive of GST as displayed at checkout. All fees are non-refundable once the cooling period ends or trading begins, whichever is earlier.`],
  ['4. Trading rules', `Strict trading rules apply at all times — see /rules for the complete list. Violations result in immediate account closure. No appeals on objective rule breaches (drawdown, daily DD, hedging, etc.).`],
  ['5. Profit splits and payouts', `Profit splits are paid in INR via RazorpayX to the bank account verified during KYC. TDS u/s 194J is deducted at 10% before disbursal. First payout is capped at ₹4,000; subsequent payouts at ₹15,000 with a 21-day cool-down between requests.`],
  ['6. Anti-fraud', `EzFunded operates a multi-layer anti-fraud system. Detection of copy-trading, bots, identity overlap, IP/device clustering, or simulator exploitation results in permanent ban and forfeiture of all earned profit splits.`],
  ['7. Liability', `Platform liability is limited to the amount of the challenge fee paid. We do not guarantee uptime during NSE market hours. In case of broker feed outage we will pause trading and prorate active assessment timers.`],
  ['8. Governing law', `These Terms are governed by Indian law. Disputes are subject to the exclusive jurisdiction of competent courts in India.`],
  ['9. Changes', `We may update these Terms from time to time. Material changes will be notified via email and require re-acceptance.`],
];

export default function TermsPage() {
  return (
    <>
      <Nav />
      <article className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-4xl font-bold mb-2">Terms & Conditions</h1>
        <p className="text-ink-mute text-sm">Effective date: {new Date().toLocaleDateString('en-IN')}</p>
        <p className="text-ink-dim mt-6">By using EzFunded you agree to the following terms. Read carefully — these are binding.</p>
        <div className="mt-10 space-y-8">
          {SECTIONS.map(([h, b]) => (
            <section key={h}>
              <h2 className="text-xl font-semibold text-ink">{h}</h2>
              <p className="text-ink-dim mt-2 leading-relaxed">{b}</p>
            </section>
          ))}
        </div>
        <p className="mt-10 text-ink-mute text-sm">This document is provisional until SEBI-securities-law specialist sign-off.</p>
      </article>
      <Footer />
    </>
  );
}
