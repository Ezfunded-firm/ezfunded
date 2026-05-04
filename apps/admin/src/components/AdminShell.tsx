'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const SECTIONS = [
  { title: 'Live', items: [
    ['/', 'Ops Dashboard'],
    ['/live/activity', 'Live Trading'],
    ['/live/feed', 'Tick Feed'],
    ['/live/circuit-breakers', 'Circuit Breakers'],
  ]},
  { title: 'Users', items: [
    ['/users', 'Users'],
    ['/kyc', 'KYC Queue'],
    ['/accounts', 'Accounts'],
    ['/accounts/funded', 'Funded'],
    ['/accounts/breached', 'Breached'],
  ]},
  { title: 'Trading', items: [
    ['/orders', 'All Orders'],
    ['/trades', 'All Trades'],
    ['/replay', 'Tick Replay'],
  ]},
  { title: 'Money', items: [
    ['/payouts', 'Payout Queue'],
    ['/payouts/tds', 'TDS Reports'],
  ]},
  { title: 'Fraud', items: [
    ['/fraud', 'Fraud Dashboard'],
    ['/fraud/risk', 'High Risk Users'],
    ['/fraud/ip-clusters', 'IP Clusters'],
    ['/fraud/device-clusters', 'Device Clusters'],
    ['/fraud/identity', 'Identity Overlap'],
  ]},
  { title: 'Suspensions', items: [
    ['/suspensions', 'Queue'],
    ['/suspensions/bans', 'Bans'],
  ]},
  { title: 'Config', items: [
    ['/plans', 'Plans'],
    ['/coupons', 'Coupons'],
    ['/rules', 'Rules Editor'],
    ['/instruments', 'Instruments'],
    ['/system', 'System'],
    ['/team', 'Team / RBAC'],
  ]},
  { title: 'Reports', items: [
    ['/reports', 'Business'],
    ['/reports/revenue', 'Revenue'],
    ['/reports/funnel', 'Funnel'],
    ['/reports/liability', 'Payout Liability'],
  ]},
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 border-r border-bg-line bg-bg-soft p-3 overflow-y-auto">
        <div className="px-2 py-3 mb-2">
          <div className="font-bold text-brand">EzFunded · Admin</div>
          <div className="text-[10px] text-ink-mute">Internal use only</div>
        </div>
        {SECTIONS.map((s) => (
          <div key={s.title} className="mb-2">
            <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-ink-mute">{s.title}</div>
            {s.items.map(([href, label]) => (
              <Link key={href} href={href}
                className={clsx('block px-3 py-1.5 rounded text-sm',
                  path === href ? 'bg-bg-card text-ink' : 'text-ink-dim hover:text-ink hover:bg-bg-card/60')}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </aside>
      <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 px-8 pt-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-ink-dim text-sm mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
