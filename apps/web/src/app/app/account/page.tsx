'use client';

import { PageHeader, Stat, Section, Tabs, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

const tabs = [
  { href: '/app/account', label: 'Overview' },
  { href: '/app/account/state', label: 'Rule State' },
  { href: '/app/account/progress', label: 'Phase Progress' },
];

const inr = (n: any) => '₹' + Number(n).toLocaleString('en-IN');

export default function AccountPage() {
  const { data, loading } = useApi<any[]>('/accounts');
  const a = data?.[0];
  return (
    <div className="p-8">
      <PageHeader title="Account overview" />
      <Tabs tabs={tabs} active="/app/account" />
      {loading && <div className="text-ink-mute text-sm">Loading…</div>}
      {!loading && !a && <Empty title="No accounts yet." cta={{ href: '/app/buy', label: 'Buy challenge' }} />}
      {a && (
        <>
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Stat label="Plan" value={a.plan.name} />
            <Stat label="Phase" value={a.phase} tone="brand" />
            <Stat label="Equity" value={inr(a.equityInr)} tone="bull" />
            <Stat label="Trailing DD" value={`${Number(a.maxDdUsedPct).toFixed(2)}%`} />
          </div>
          <Section title="Account meta">
            <dl className="grid md:grid-cols-2 gap-3 text-sm">
              <Row k="Account ID" v={a.id} />
              <Row k="Status" v={a.status} />
              <Row k="Days traded" v={String(a.daysTraded)} />
              <Row k="Total profit" v={inr(a.totalProfit)} />
            </dl>
          </Section>
        </>
      )}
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
