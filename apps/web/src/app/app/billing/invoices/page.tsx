'use client';

import { PageHeader, DataTable, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Purchase = { id: string; amountInr: number; gstInr: number; totalInr: number; status: string; createdAt: string; plan: { name: string } };

export default function Invoices() {
  const { data, loading } = useApi<Purchase[]>('/purchases');
  const paid = (data ?? []).filter((p) => p.status === 'PAID');
  return (
    <div className="p-8">
      <PageHeader title="Invoices" subtitle="GST-compliant PDFs (download generated on demand)." />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !paid.length ? <Empty title="No invoices yet." />
        : <DataTable rows={paid} cols={[
            { key: 'i', label: 'Invoice', render: (r) => <span className="font-mono text-xs">INV-{r.id.slice(-8).toUpperCase()}</span> },
            { key: 'p', label: 'For', render: (r) => `${r.plan?.name ?? ''} challenge` },
            { key: 'a', label: 'Total', render: (r) => <span className="font-mono">₹{r.totalInr.toLocaleString('en-IN')}</span> },
            { key: 't', label: 'Date', render: (r) => <span className="text-ink-dim">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span> },
          ]} />}
    </div>
  );
}
