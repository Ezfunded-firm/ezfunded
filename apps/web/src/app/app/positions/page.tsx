import Link from 'next/link';
import { PageHeader, DataTable, Badge, Tabs } from '@/components/PageKit';
import { POSITIONS } from '@/lib/mock';

export default function PositionsPage() {
  return (
    <div className="p-8">
      <PageHeader title="Positions" subtitle="Open positions update in real-time over Socket.IO." />
      <Tabs active="/app/positions" tabs={[{ href: '/app/positions', label: 'Open' }, { href: '/app/positions/closed', label: 'Closed' }]} />
      <DataTable
        rows={POSITIONS}
        cols={[
          { key: 's', label: 'Symbol', render: (r) => <Link href={`/app/positions/${r.id}`} className="font-medium hover:text-brand">{r.symbol}</Link> },
          { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
          { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
          { key: 'a', label: 'Avg', render: (r) => <span className="font-mono">{r.avg.toFixed(2)}</span> },
          { key: 'l', label: 'LTP', render: (r) => <span className="font-mono">{r.ltp.toFixed(2)}</span> },
          { key: 'p', label: 'P&L', render: (r) => <span className={`font-mono ${r.pnl >= 0 ? 'text-bull' : 'text-bear'}`}>{r.pnl >= 0 ? '+' : ''}₹{r.pnl}</span> },
          { key: 'sl', label: 'SL', render: (r) => <span className="font-mono">{r.sl}</span> },
          { key: 'x', label: '', render: () => <button className="text-bear text-xs">Square off</button> },
        ]}
        empty="No open positions."
      />
    </div>
  );
}
