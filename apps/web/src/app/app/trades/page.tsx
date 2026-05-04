import Link from 'next/link';
import { PageHeader, DataTable, Badge } from '@/components/PageKit';
import { TRADES } from '@/lib/mock';

export default function TradesPage() {
  return (
    <div className="p-8">
      <PageHeader title="Trade History"
        subtitle="Every fill with slippage, latency, and tick-snapshot replay."
        action={<button className="btn-ghost">Export CSV</button>}
      />
      <DataTable
        rows={TRADES}
        cols={[
          { key: 's', label: 'Symbol', render: (r) => <Link href={`/app/trades/${r.id}`} className="font-medium hover:text-brand">{r.symbol}</Link> },
          { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
          { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
          { key: 'e', label: 'Entry', render: (r) => <span className="font-mono">{r.entry}</span> },
          { key: 'x', label: 'Exit', render: (r) => <span className="font-mono">{r.exit}</span> },
          { key: 'p', label: 'P&L', render: (r) => <span className={`font-mono ${r.pnl >= 0 ? 'text-bull' : 'text-bear'}`}>{r.pnl >= 0 ? '+' : ''}₹{r.pnl}</span> },
          { key: 'sl', label: 'Slip %', render: (r) => <span className="font-mono text-ink-dim">{r.slip}%</span> },
          { key: 'a', label: 'When', render: (r) => <span className="text-ink-dim">{r.at}</span> },
        ]}
      />
    </div>
  );
}
