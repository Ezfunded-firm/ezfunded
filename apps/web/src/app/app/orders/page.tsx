'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

type Order = { id: string; symbol: string; side: 'BUY' | 'SELL'; type: string; qty: number; price: string | null; status: string; placedAt: string };

export default function OrdersPage() {
  const { data, loading, reload } = useApi<Order[]>('/orders');

  async function cancel(id: string) {
    if (!confirm('Cancel this order?')) return;
    await api.del(`/orders/${id}`);
    reload();
  }

  return (
    <div className="p-8">
      <PageHeader title="Orders" />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No orders yet." />
        : <DataTable rows={data} cols={[
            { key: 's', label: 'Symbol', render: (r) => <span className="font-medium">{r.symbol}</span> },
            { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
            { key: 'ty', label: 'Type', render: (r) => r.type },
            { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
            { key: 'p', label: 'Price', render: (r) => <span className="font-mono">{r.price ? Number(r.price).toFixed(2) : '—'}</span> },
            { key: 'st', label: 'Status', render: (r) => <Badge tone={r.status === 'FILLED' ? 'bull' : r.status === 'REJECTED' ? 'bear' : 'brand'}>{r.status}</Badge> },
            { key: 'a', label: 'Placed', render: (r) => <span className="text-ink-dim">{new Date(r.placedAt).toLocaleString('en-IN')}</span> },
            { key: 'x', label: '', render: (r) => r.status === 'WORKING' ? <button onClick={() => cancel(r.id)} className="text-bear text-xs">Cancel</button> : null },
          ]} />}
    </div>
  );
}
