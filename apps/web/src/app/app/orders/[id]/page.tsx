import { Crumbs, PageHeader, Stat, Section } from '@/components/PageKit';

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="p-8">
      <Crumbs items={[{ label: 'Orders', href: '/app/orders' }, { label: id }]} />
      <PageHeader title="Order detail" />
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <Stat label="Status" value="WORKING" tone="brand" />
        <Stat label="Symbol" value="HDFCBANK" />
        <Stat label="Qty" value="1" />
        <Stat label="Price" value="₹1,502.50" />
      </div>
      <Section title="Lifecycle">
        <ol className="text-sm space-y-2 text-ink-dim">
          <li>· 11:30:01 — Received by gateway</li>
          <li>· 11:30:01 — Risk checks passed</li>
          <li>· 11:30:02 — Working at exchange</li>
        </ol>
      </Section>
      <div className="flex gap-3">
        <button className="btn-ghost">Modify</button>
        <button className="btn-ghost text-bear">Cancel</button>
      </div>
    </div>
  );
}
