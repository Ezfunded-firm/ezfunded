import Link from 'next/link';
import { PageHeader, DataTable, Badge } from '@/components/PageKit';
import { ORDERS } from '@/lib/mock';

export default function OrdersPage() {
  return (
    <div className="p-8">
      <PageHeader title="Orders" subtitle="Working, filled, rejected and cancelled orders." />
      <DataTable
        rows={ORDERS}
        cols={[
          { key: 's', label: 'Symbol', render: (r) => <Link href={`/app/orders/${r.id}`} className="font-medium hover:text-brand">{r.symbol}</Link> },
          { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
          { key: 'ty', label: 'Type', render: (r) => r.type },
          { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
          { key: 'p', label: 'Price', render: (r) => <span className="font-mono">{r.price}</span> },
          { key: 'st', label: 'Status', render: (r) => <Badge tone="brand">{r.status}</Badge> },
          { key: 'a', label: 'Placed', render: (r) => <span className="text-ink-dim">{r.placedAt}</span> },
        ]}
        empty="No orders yet."
      />
    </div>
  );
}
