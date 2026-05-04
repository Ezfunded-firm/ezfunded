import { Crumbs, PageHeader, Stat, Section } from '@/components/PageKit';

export default async function TradeReplay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="p-8">
      <Crumbs items={[{ label: 'Trades', href: '/app/trades' }, { label: id }]} />
      <PageHeader title="Trade replay" subtitle="–5s to +30s tick snapshot for forensic review." />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Symbol" value="RELIANCE" />
        <Stat label="P&L" value="+₹5.20" tone="bull" />
        <Stat label="Slippage" value="0.02%" />
        <Stat label="Latency" value="84 ms" />
      </div>
      <Section title="Tick replay">
        <div className="h-64 grid place-items-center text-ink-mute text-sm">[chart with entry/exit markers]</div>
      </Section>
    </div>
  );
}
