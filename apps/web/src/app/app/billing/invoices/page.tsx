import { PageHeader, DataTable } from '@/components/PageKit';
import { PURCHASES } from '@/lib/mock';

export default function Invoices() {
  return (
    <div className="p-8">
      <PageHeader title="Invoices" subtitle="GST-compliant PDFs stored in S3." />
      <DataTable
        rows={PURCHASES}
        cols={[
          { key: 'i', label: 'Invoice', render: (r) => <span className="font-mono">{r.invoice}</span> },
          { key: 'p', label: 'For', render: (r) => `${r.plan} challenge` },
          { key: 'a', label: 'Total', render: (r) => <span className="font-mono">₹{(r.amount + r.gst).toLocaleString('en-IN')}</span> },
          { key: 't', label: 'Date', render: (r) => <span className="text-ink-dim">{r.at}</span> },
          { key: 'd', label: '', render: () => <a className="text-brand hover:underline" href="#">Download PDF</a> },
        ]}
      />
    </div>
  );
}
