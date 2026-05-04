import Link from 'next/link';
import { PageHeader, Stat, Section, Badge } from '@/components/PageKit';

export default function FundedHome() {
  return (
    <div className="p-8">
      <PageHeader
        title="Funded dashboard"
        subtitle="Cycle 2 · 70/30 split · Next eligibility in 6 days"
        action={<Link href="/app/funded/payout/new" className="btn-primary">Request Payout</Link>}
      />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Funded since" value="2026-04-08" />
        <Stat label="Total earned" value="₹7,200" tone="bull" />
        <Stat label="Cycle" value="2" tone="brand" />
        <Stat label="Days till payout" value="6" />
      </div>
      <Section title="Payout eligibility">
        <ul className="text-sm space-y-2">
          <li className="flex justify-between"><span className="text-ink-dim">Min trading days (14)</span><Badge tone="bull">8 / 14</Badge></li>
          <li className="flex justify-between"><span className="text-ink-dim">Profit target (7%)</span><Badge tone="bull">5.4% / 7%</Badge></li>
          <li className="flex justify-between"><span className="text-ink-dim">Cooldown (21d)</span><Badge tone="bull">15 / 21</Badge></li>
        </ul>
      </Section>
    </div>
  );
}
