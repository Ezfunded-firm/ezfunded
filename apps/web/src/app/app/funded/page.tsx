'use client';

import Link from 'next/link';
import { PageHeader, Stat, Section, Empty, Badge } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

const inr = (n: any) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export default function FundedHome() {
  const { data: accounts, loading } = useApi<any[]>('/accounts');
  const funded = (accounts ?? []).filter((a) => a.phase === 'FUNDED');

  if (loading) return <div className="p-8 text-ink-mute">Loading…</div>;
  if (!funded.length) return (
    <div className="p-8">
      <PageHeader title="Funded dashboard" />
      <Empty title="No funded accounts yet" hint="Pass a challenge to unlock the funded phase." cta={{ href: '/app/account/progress', label: 'View challenge progress' }} />
    </div>
  );

  return (
    <div className="p-8">
      <PageHeader
        title="Funded dashboard"
        action={<Link href="/app/funded/payout/new" className="btn-primary">Request Payout</Link>}
      />
      {funded.map((a) => (
        <Section key={a.id} title={a.plan.name}>
          <div className="grid md:grid-cols-4 gap-4">
            <Stat label="Equity" value={inr(a.equityInr)} tone={Number(a.equityInr) >= Number(a.balanceInr) ? 'bull' : 'bear'} />
            <Stat label="Total profit" value={inr(a.totalProfit)} tone="bull" />
            <Stat label="Days traded" value={a.daysTraded} />
            <Stat label="Status" value={<Badge tone="brand">{a.status}</Badge>} />
          </div>
        </Section>
      ))}
    </div>
  );
}
