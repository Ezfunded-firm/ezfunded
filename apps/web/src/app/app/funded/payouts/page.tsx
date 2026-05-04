'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Payout = { id: string; amountInr: number; tdsInr: number; netInr: number; status: string; requestedAt: string; paidAt: string | null };

export default function PayoutHistory() {
  const { data, loading } = useApi<Payout[]>('/payouts');
  return (
    <div className="p-8">
      <PageHeader title="Payout history" />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No payouts yet." />
        : <DataTable rows={data} cols={[
            { key: 'i', label: 'ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
            { key: 'a', label: 'Gross', render: (r) => <span className="font-mono">₹{r.amountInr.toLocaleString('en-IN')}</span> },
            { key: 't', label: 'TDS', render: (r) => <span className="font-mono">-₹{r.tdsInr.toLocaleString('en-IN')}</span> },
            { key: 'n', label: 'Net', render: (r) => <span className="font-mono text-bull">₹{r.netInr.toLocaleString('en-IN')}</span> },
            { key: 's', label: 'Status', render: (r) => <Badge tone={r.status === 'PAID' ? 'bull' : r.status === 'REJECTED' ? 'bear' : 'brand'}>{r.status}</Badge> },
            { key: 'd', label: 'Requested', render: (r) => <span className="text-ink-dim">{new Date(r.requestedAt).toLocaleString('en-IN')}</span> },
          ]} />}
    </div>
  );
}
