import { LegalPage } from '@/components/LegalPage';

export const metadata = { title: 'Privacy Policy · EzFunded' };

export default function PrivacyPage() {
  return <LegalPage
    title="Privacy Policy"
    intro="EzFunded collects only the information needed to verify your identity, run the assessment, and pay you. We never sell your data. This policy explains what we collect, how we use it, and your rights."
    sections={[
      ['1. Data we collect',
        `Account data: email, name, phone.\nKYC data: PAN (hashed), Aadhaar (hashed last-4 visible), bank details, selfie image, address proof, liveness video.\nDevice data: IP address, ASN, geo-location, browser fingerprint, OS, screen size, timezone.\nTrading data: every order, fill, position, P&L snapshot is stored permanently.`],
      ['2. How we use it',
        `Identity verification (Hyperverge), KYC compliance, fraud prevention (IP/device clusters, identity overlap, behavioural biometrics), payouts (RazorpayX), TDS reporting, customer support, and regulatory audit.`],
      ['3. Storage and security',
        `Aadhaar and PAN are stored as one-way hashes; raw values are never persisted unencrypted. Selfies and address documents live in AWS S3 with KMS encryption-at-rest. Audit logs are append-only and replicated across regions. Production data access is restricted to a small ops team and fully logged.`],
      ['4. Sharing',
        `We share data with: Razorpay (payments), Hyperverge (KYC), Angel One (market data only — no PII), and our cloud providers (AWS). We never sell or rent your data to advertisers.`],
      ['5. Your rights',
        `You may request a copy of your data, correction of inaccurate fields, or deletion of your account at privacy@ezfunded.in. Some data must be retained for tax/regulatory compliance even after account closure (PAN linkage, payout records — 8 years per Income Tax Act).`],
      ['6. Cookies',
        `We use cookies for authentication only (httpOnly, sameSite=lax). No third-party advertising cookies. Analytics is server-side via PostHog with IP anonymisation.`],
      ['7. Contact',
        `Privacy queries: privacy@ezfunded.in. Grievance officer: pending appointment per IT Rules 2021.`],
    ]}
  />;
}
