import Link from 'next/link';
import { PageHeader, Section } from '@/components/PageKit';

export default function PasswordPage() {
  return (
    <div className="p-8 max-w-2xl">
      <PageHeader title="Password" />
      <Section>
        <p className="text-sm text-ink-dim">EzFunded uses passwordless auth — there is no password to change.</p>
        <ul className="mt-4 list-disc list-inside text-sm text-ink-dim space-y-1">
          <li>Email OTP — request a fresh code each time you sign in.</li>
          <li>Google OAuth — change at <a className="text-brand hover:underline" href="https://myaccount.google.com/security" target="_blank" rel="noreferrer">myaccount.google.com/security</a>.</li>
          <li>For trading actions, enable TOTP MFA below.</li>
        </ul>
        <Link href="/app/settings/mfa" className="btn-primary mt-6">Manage MFA</Link>
      </Section>
    </div>
  );
}
