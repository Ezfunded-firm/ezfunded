'use client';

import Link from 'next/link';
import { PageHeader, Stat, Section, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Account = {
  id: string; phase: string; step: number; status: string;
  balanceInr: string; equityInr: string; peakEquityInr: string;
  maxDdUsedPct: string; dailyDdUsedPct: string; daysTraded: number;
  totalProfit: string;
  plan: { code: string; name: string; accountSizeInr: string; splitPctTrader: number };
};

const inr = (n: string | number) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export default function AppHome() {
  const { data: accounts, loading } = useApi<Account[]>('/accounts');
  const a = accounts?.[0];

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Welcome back, Trader"
        subtitle={a ? `${a.plan.name} · ${a.phase} · Step ${a.step}` : 'Get started by purchasing a challenge'}
        action={<Link href="/app/trade" className="btn-primary">Open Terminal</Link>}
      />

      {loading && <div className="text-ink-mute text-sm">Loading…</div>}
      {!loading && !a && (
        <Empty title="No active account" hint="Buy a challenge to start trading." cta={{ href: '/app/buy', label: 'Browse plans' }} />
      )}
      {a && (
        <>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Stat label="Account" value={inr(a.balanceInr)} />
            <Stat label="Equity" value={inr(a.equityInr)} tone={Number(a.equityInr) >= Number(a.balanceInr) ? 'bull' : 'bear'} />
            <Stat label="Total P&L" value={inr(a.totalProfit)} tone={Number(a.totalProfit) >= 0 ? 'bull' : 'bear'} />
            <Stat label="DD used" value={`${Number(a.maxDdUsedPct).toFixed(2)}%`} />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <Section title="Phase">
              <div className="text-3xl font-bold">Step {a.step}</div>
              <div className="text-sm text-ink-dim mt-2">Phase: {a.phase}</div>
              <div className="text-xs text-ink-mute mt-1">Status: {a.status}</div>
            </Section>
            <Section title="Trading days"><div className="text-3xl font-bold">{a.daysTraded}</div></Section>
            <Section title="Daily DD"><div className="text-3xl font-bold">{Number(a.dailyDdUsedPct).toFixed(2)}%</div></Section>
          </div>
        </>
      )}

      {accounts && accounts.length > 1 && (
        <Section title="Other accounts">
          <ul className="space-y-2">
            {accounts.slice(1).map((x) => (
              <li key={x.id} className="flex justify-between text-sm">
                <span>{x.plan.name} · Step {x.step}</span>
                <span className="text-ink-dim">{x.status}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
