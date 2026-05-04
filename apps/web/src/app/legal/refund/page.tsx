import { LegalPage } from '@/components/LegalPage';

export const metadata = { title: 'Refund Policy · EzFunded' };

export default function RefundPage() {
  return <LegalPage
    title="Refund Policy"
    intro="EzFunded is a digital service. Once trading begins on a challenge account, the fee is consumed. Refunds are limited to two narrow windows."
    sections={[
      ['1. Refund window', `If you have NOT started trading and the 48-hour cooling period has not elapsed, you may request a full refund minus payment-processor fees (~2.5%). Email refunds@ezfunded.in with your purchase ID.`],
      ['2. Failed payments', `If your payment is debited but not credited within 24 hours, contact support immediately. Razorpay reconciliation typically resolves within 5–7 business days. We will not double-charge.`],
      ['3. Account breached', `Once the challenge account starts and a rule is breached (drawdown, daily DD, hedging, etc.), the fee is non-refundable. This is the core of the skill-assessment service.`],
      ['4. Service disruption', `If our platform is unavailable for more than 48 cumulative hours during NSE market hours within an active assessment window, we will prorate your assessment timer. We do not issue cash refunds for downtime.`],
      ['5. Chargebacks', `Filing a chargeback in violation of this policy will result in immediate account closure and KYC blacklist. We will contest unjustified chargebacks with full audit logs.`],
      ['6. Processing', `Approved refunds reach your account within 7–10 business days via the original payment method.`],
    ]}
  />;
}
