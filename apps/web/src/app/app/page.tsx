import Link from 'next/link';
import { PageHeader, Stat, Section, Badge } from '@/components/PageKit';

export default function AppHome() {
  return (
    <div className="p-8">
      <PageHeader
        title="Welcome back, Trader"
        subtitle="Pro Challenge · Step 1 · Day 5 of 7 minimum"
        action={<Link href="/app/trade" className="btn-primary">Open Terminal</Link>}
      />

      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Account" value="₹2,00,000" />
        <Stat label="Equity" value="₹2,07,420" tone="bull" />
        <Stat label="Today P&L" value="+₹1,210" tone="bull" />
        <Stat label="Drawdown used" value="1.4% / 4%" />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Section title="Step 1 — Profit target">
          <div className="text-3xl font-bold">4.2% / 8.0%</div>
          <div className="mt-3 h-2 rounded bg-bg-soft overflow-hidden">
            <div className="h-full bg-brand" style={{ width: '52%' }} />
          </div>
          <div className="mt-3 text-xs text-ink-dim">Reach the target without breaching DD or consistency band.</div>
        </Section>
        <Section title="Trading days">
          <div className="text-3xl font-bold">5 / 7 min</div>
          <div className="mt-3 text-xs text-ink-dim">2 more qualifying days to be eligible to pass.</div>
        </Section>
        <Section title="Rule status">
          <ul className="space-y-2 text-sm">
            {[['Stop-loss compliance', 'ok'], ['News blackout', 'ok'], ['Hedging', 'ok'], ['Behavioral', 'warn']].map(([k, s]) => (
              <li key={k} className="flex justify-between"><span className="text-ink-dim">{k}</span>
                <Badge tone={s === 'ok' ? 'bull' : 'warn'}>{s.toUpperCase()}</Badge>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section title="Quick actions">
        <div className="grid md:grid-cols-4 gap-3 text-sm">
          {[
            ['/app/trade', 'Open Terminal'],
            ['/app/positions', 'View Positions'],
            ['/app/funded/payout/new', 'Request Payout'],
            ['/app/buy', 'Buy New Challenge'],
          ].map(([h, l]) => (
            <Link key={h} href={h} className="btn-ghost">{l}</Link>
          ))}
        </div>
      </Section>
    </div>
  );
}
