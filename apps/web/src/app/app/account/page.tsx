import { PageHeader, Stat, Section, Tabs } from '@/components/PageKit';

const tabs = [
  { href: '/app/account', label: 'Overview' },
  { href: '/app/account/state', label: 'Rule State' },
  { href: '/app/account/progress', label: 'Phase Progress' },
];

export default function AccountPage() {
  return (
    <div className="p-8">
      <PageHeader title="Account overview" />
      <Tabs tabs={tabs} active="/app/account" />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Plan" value="Pro · ₹2,00,000" />
        <Stat label="Phase" value="Step 1" tone="brand" />
        <Stat label="Equity" value="₹2,07,420" tone="bull" />
        <Stat label="Trailing DD" value="1.4% / 4%" />
      </div>
      <Section title="Account meta">
        <dl className="grid md:grid-cols-2 gap-3 text-sm">
          <Row k="Account ID" v="ACC-7C9F2A" />
          <Row k="Started" v="2026-04-30 09:20 IST" />
          <Row k="Max days" v="30 (25 remaining)" />
          <Row k="Min days" v="7 (5 done)" />
        </dl>
      </Section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-bg-line/40 py-2">
      <dt className="text-ink-dim">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
