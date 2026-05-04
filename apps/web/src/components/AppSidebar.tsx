'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const SECTIONS = [
  {
    title: 'Trade',
    items: [
      ['/app', 'Overview'],
      ['/app/trade', 'Trading Terminal'],
      ['/app/watchlists', 'Watchlists'],
      ['/app/positions', 'Positions'],
      ['/app/positions/closed', 'Closed Positions'],
      ['/app/orders', 'Orders'],
      ['/app/trades', 'Trade History'],
    ],
  },
  {
    title: 'Account',
    items: [
      ['/app/account', 'Account'],
      ['/app/account/state', 'Rule State'],
      ['/app/account/progress', 'Phase Progress'],
    ],
  },
  {
    title: 'Analytics',
    items: [
      ['/app/analytics', 'Performance'],
      ['/app/analytics/equity', 'Equity Curve'],
      ['/app/analytics/drawdown', 'Drawdown'],
      ['/app/analytics/winloss', 'Win/Loss'],
      ['/app/analytics/by-symbol', 'By Symbol'],
      ['/app/analytics/monthly', 'Monthly'],
    ],
  },
  {
    title: 'Funded',
    items: [
      ['/app/funded', 'Funded Dashboard'],
      ['/app/funded/payout/new', 'Request Payout'],
      ['/app/funded/payouts', 'Payout History'],
      ['/app/funded/tds', 'TDS Certificates'],
    ],
  },
  {
    title: 'Billing',
    items: [
      ['/app/buy', 'Buy New Challenge'],
      ['/app/billing/purchases', 'Purchases'],
      ['/app/billing/invoices', 'Invoices'],
    ],
  },
  {
    title: 'Settings',
    items: [
      ['/app/settings/profile', 'Profile'],
      ['/app/settings/security', 'Security'],
      ['/app/settings/sessions', 'Sessions'],
      ['/app/settings/notifications', 'Notifications'],
      ['/app/notifications', 'Notification Center'],
      ['/app/help', 'Help Center'],
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 border-r border-bg-line bg-bg-soft p-3 flex flex-col gap-2 overflow-y-auto">
      <Link href="/" className="flex items-center gap-2 px-2 py-3">
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand to-brand-alt" />
        <span className="font-bold">EzFunded</span>
      </Link>
      {SECTIONS.map((s) => (
        <div key={s.title}>
          <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-ink-mute">{s.title}</div>
          {s.items.map(([href, label]) => (
            <Link key={href} href={href}
              className={clsx(
                'block px-3 py-1.5 rounded text-sm',
                pathname === href ? 'bg-bg-card text-ink' : 'text-ink-dim hover:text-ink hover:bg-bg-card/60',
              )}
            >{label}</Link>
          ))}
        </div>
      ))}
      <div className="mt-auto chip text-[10px]">● Live · NSE feed healthy</div>
    </aside>
  );
}
