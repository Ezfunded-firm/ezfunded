import Link from 'next/link';
import { PageHeader, DataTable, Badge } from '@/components/PageKit';
import { PAYOUTS } from '@/lib/mock';

export default function PayoutHistory() {
  return (
    <div className="p-8">
      <PageHeader title="Payout history" />
      <DataTable
        rows={PAYOUTS}
        cols={[
          { key: 'i', label: 'ID', render: (r) => <Link className="font-mono hover:text-brand" href={`/app/funded/payouts/${r.id}`}>{r.id}</Link> },
          { key: 'a', label: 'Gross', render: (r) => <span className="font-mono">₹{r.amount}</span> },
          { key: 't', label: 'TDS', render: (r) => <span className="font-mono">-₹{r.tds}</span> },
          { key: 'n', label: 'Net', render: (r) => <span className="font-mono text-bull">₹{r.net}</span> },
          { key: 's', label: 'Status', render: (r) => <Badge tone="bull">{r.status}</Badge> },
          { key: 'd', label: 'Paid', render: (r) => <span className="text-ink-dim">{r.paidAt}</span> },
        ]}
      />
    </div>
  );
}
