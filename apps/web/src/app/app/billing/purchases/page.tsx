'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Purchase = { id: string; amountInr: number; gstInr: number; totalInr: number; status: string; createdAt: string; plan: { code: string; name: string } };

export default function Purchases() {
  const { data, loading } = useApi<Purchase[]>('/purchases');
  return (
    <div className="p-8">
      <PageHeader title="Purchase history" />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No purchases yet." cta={{ href: '/app/buy', label: 'Browse plans' }} />
        : <DataTable rows={data} cols={[
            { key: 'p', label: 'Plan', render: (r) => r.plan?.name ?? r.id },
            { key: 'a', label: 'Amount', render: (r) => <span className="font-mono">₹{r.amountInr.toLocaleString('en-IN')}</span> },
            { key: 'g', label: 'GST', render: (r) => <span className="font-mono">₹{r.gstInr.toLocaleString('en-IN')}</span> },
            { key: 't', label: 'Total', render: (r) => <span className="font-mono">₹{r.totalInr.toLocaleString('en-IN')}</span> },
            { key: 'd', label: 'When', render: (r) => <span className="text-ink-dim">{new Date(r.createdAt).toLocaleString('en-IN')}</span> },
            { key: 's', label: 'Status', render: (r) => <Badge tone={r.status === 'PAID' ? 'bull' : r.status === 'FAILED' ? 'bear' : 'brand'}>{r.status}</Badge> },
          ]} />}
    </div>
  );
}
