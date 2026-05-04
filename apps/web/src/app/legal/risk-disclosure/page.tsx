import { LegalPage } from '@/components/LegalPage';

export const metadata = { title: 'Risk Disclosure · EzFunded' };

export default function RiskDisclosurePage() {
  return <LegalPage
    title="Risk Disclosure"
    intro="Read before paying any challenge fee. By proceeding you confirm you have read and understood the risks below."
    sections={[
      ['1. Skill-assessment, not investment', `EzFunded is NOT a securities broker, investment platform, or fund manager. Profit splits are not investment returns; they are payouts for demonstrated skill on a simulated environment. There is no guarantee of any payout.`],
      ['2. Challenge fees are at risk', `Most participants do NOT reach the funded phase. Industry-standard pass-through is 5–22% depending on tier. Treat the challenge fee as the cost of an evaluation, not a deposit.`],
      ['3. Strict, automated rule enforcement', `Drawdown, daily-DD, hedging, news-blackout, and rate-limit rules are enforced by the platform without human intervention. A breach ends the account immediately. There are no soft warnings or appeals on objective rule breaches.`],
      ['4. Simulated execution', `All fills happen on a simulator using live NSE/BSE prices. Real-world execution differs: slippage, partial fills, broker rejections, and overnight gaps may produce materially different outcomes than the simulator. Past simulator performance is not indicative of real broker performance.`],
      ['5. Market data dependency', `EzFunded relies on Angel One SmartAPI for real-time market data. Vendor outages, NSE-side delays, or systemic events may cause feed gaps. We will pause trading when feed quality degrades; we do not refund fees for ordinary market disruptions.`],
      ['6. Tax and compliance', `Profit splits are subject to TDS u/s 194J at 10%. You are responsible for declaring this income and paying any additional tax owed. We issue Form 16A annually.`],
      ['7. Regulatory', `India's regulatory landscape for skill-assessment trading platforms is evolving. SEBI may issue advisories that change how this service operates. We will notify you of material changes and may close existing accounts if required by law (with pro-rata refund of unconsumed fees).`],
      ['8. No financial advice', `Nothing on this platform constitutes investment advice. Educational material on /rules and the trading dashboard is for skill-evaluation purposes only.`],
    ]}
  />;
}
