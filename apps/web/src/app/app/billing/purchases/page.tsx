import { PageHeader, DataTable, Badge } from '@/components/PageKit';
import { PURCHASES } from '@/lib/mock';

export default function Purchases() {
  return (
    <div className="p-8">
      <PageHeader title="Purchase history" />
      <DataTable
        rows={PURCHASES}
        cols={[
          { key: 'p', label: 'Plan', render: (r) => r.plan },
          { key: 'a', label: 'Amount', render: (r) => <span className="font-mono">₹{r.amount.toLocaleString('en-IN')}</span> },
          { key: 'g', label: 'GST', render: (r) => <span className="font-mono">₹{r.gst}</span> },
          { key: 't', label: 'When', render: (r) => <span className="text-ink-dim">{r.at}</span> },
          { key: 's', label: 'Status', render: (r) => <Badge tone="bull">{r.status}</Badge> },
          { key: 'i', label: 'Invoice', render: (r) => <a className="text-brand hover:underline" href="#">{r.invoice}</a> },
        ]}
      />
    </div>
  );
}
