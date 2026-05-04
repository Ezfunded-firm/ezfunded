import { Crumbs, PageHeader, Stat, Section } from '@/components/PageKit';

export default async function PositionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="p-8">
      <Crumbs items={[{ label: 'Positions', href: '/app/positions' }, { label: id }]} />
      <PageHeader title="RELIANCE · Long 1" subtitle="Opened 11:18 IST · Token 2885" />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Avg entry" value="₹2,948.20" />
        <Stat label="LTP" value="₹2,953.40" />
        <Stat label="Unrealised P&L" value="+₹5.20" tone="bull" />
        <Stat label="Stop-loss" value="₹2,930.00" />
      </div>
      <Section title="Modify position">
        <div className="grid md:grid-cols-3 gap-3">
          <input className="input" placeholder="New SL" />
          <input className="input" placeholder="New TP" />
          <button className="btn-primary">Update</button>
        </div>
      </Section>
      <Section title="Square off">
        <div className="flex gap-3">
          <button className="btn-ghost">Square off 50%</button>
          <button className="btn-primary bg-bear hover:bg-bear">Square off 100%</button>
        </div>
      </Section>
    </div>
  );
}
