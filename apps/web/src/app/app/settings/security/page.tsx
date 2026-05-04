import Link from 'next/link';
import { PageHeader, Section, Badge } from '@/components/PageKit';

export default function Security() {
  return (
    <div className="p-8 max-w-3xl">
      <PageHeader title="Security" />
      <Section title="Sign-in method">
        <div className="text-sm text-ink-dim">EzFunded uses passwordless auth. Choose how you sign in:</div>
        <ul className="mt-4 space-y-3">
          <Row label="Email OTP" status="enabled" />
          <Row label="Google" status="enabled" />
          <Row label="TOTP MFA (for trading actions)" status="recommended" cta={{ href: '/auth/mfa/setup', label: 'Enable' }} />
        </ul>
      </Section>
      <Section title="Quick links">
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/app/settings/sessions" className="btn-ghost">Active sessions</Link>
          <Link href="/app/settings/notifications" className="btn-ghost">Notifications</Link>
        </div>
      </Section>
    </div>
  );
}

function Row({ label, status, cta }: { label: string; status: 'enabled' | 'recommended'; cta?: { href: string; label: string } }) {
  return (
    <li className="flex items-center justify-between border-b border-bg-line/40 pb-3">
      <span>{label}</span>
      <div className="flex gap-3 items-center">
        {status === 'enabled' ? <Badge tone="bull">Enabled</Badge> : <Badge tone="warn">Recommended</Badge>}
        {cta && <Link href={cta.href} className="text-brand text-sm hover:underline">{cta.label}</Link>}
      </div>
    </li>
  );
}
