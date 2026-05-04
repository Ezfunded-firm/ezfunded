import { PageHeader, Stat, Section } from '@/components/PageKit';

export default function Analytics() {
  return (
    <div className="p-8">
      <PageHeader title="Performance" subtitle="Aggregated stats across this account." />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Net P&L" value="+₹7,420" tone="bull" />
        <Stat label="Win rate" value="58%" />
        <Stat label="Profit factor" value="1.74" />
        <Stat label="Avg R" value="1.2" />
      </div>
      <Section title="Equity curve">
        <div className="h-64 grid place-items-center text-ink-mute text-sm">[lightweight-charts]</div>
      </Section>
      <Section title="Drawdown">
        <div className="h-40 grid place-items-center text-ink-mute text-sm">[area chart]</div>
      </Section>
    </div>
  );
}
