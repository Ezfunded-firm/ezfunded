'use client';

import Link from 'next/link';
import { PageHeader, DataTable, Empty, Tabs } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

export default function DocumentsPage() {
  const { data: purchases, loading } = useApi<any[]>('/purchases');
  const { data: payouts } = useApi<any[]>('/payouts');
  const invoices = (purchases ?? []).filter((p) => p.status === 'PAID');
  const tdsCerts = (payouts ?? []).filter((p) => p.status === 'PAID');

  return (
    <div className="p-8">
      <PageHeader title="Documents" subtitle="Invoices, TDS certificates, audit exports." />
      <Tabs active="invoices" tabs={[
        { href: '#', label: `Invoices (${invoices.length})` },
        { href: '/app/funded/tds', label: `TDS certificates (${tdsCerts.length})` },
      ]} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !invoices.length ? <Empty title="No invoices yet." cta={{ href: '/app/buy', label: 'Buy a challenge' }} />
        : <DataTable rows={invoices} cols={[
            { key: 'i', label: 'Invoice', render: (r) => <span className="font-mono text-xs">INV-{r.id.slice(-8).toUpperCase()}</span> },
            { key: 'p', label: 'For', render: (r) => `${r.plan?.name ?? ''} challenge` },
            { key: 'a', label: 'Total', render: (r) => <span className="font-mono">₹{r.totalInr.toLocaleString('en-IN')}</span> },
            { key: 't', label: 'Date', render: (r) => <span className="text-ink-dim">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span> },
            { key: 'd', label: '', render: () => <Link href="#" className="text-brand text-xs hover:underline">Download PDF</Link> },
          ]} />}
    </div>
  );
}
