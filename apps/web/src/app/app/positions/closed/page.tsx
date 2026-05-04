import { PageHeader, DataTable, Badge, Tabs } from '@/components/PageKit';
import { CLOSED_POSITIONS } from '@/lib/mock';

export default function ClosedPositionsPage() {
  return (
    <div className="p-8">
      <PageHeader title="Closed positions" subtitle="Realised P&L per closed position." />
      <Tabs active="/app/positions/closed" tabs={[{ href: '/app/positions', label: 'Open' }, { href: '/app/positions/closed', label: 'Closed' }]} />
      <DataTable
        rows={CLOSED_POSITIONS}
        cols={[
          { key: 's', label: 'Symbol', render: (r) => <span className="font-medium">{r.symbol}</span> },
          { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
          { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
          { key: 'e', label: 'Entry', render: (r) => <span className="font-mono">{r.entry}</span> },
          { key: 'x', label: 'Exit', render: (r) => <span className="font-mono">{r.exit}</span> },
          { key: 'p', label: 'P&L', render: (r) => <span className={`font-mono ${r.pnl >= 0 ? 'text-bull' : 'text-bear'}`}>{r.pnl >= 0 ? '+' : ''}₹{r.pnl}</span> },
          { key: 't', label: 'Closed at', render: (r) => <span className="text-ink-dim">{r.closedAt}</span> },
        ]}
      />
    </div>
  );
}
