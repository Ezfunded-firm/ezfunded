'use client';

import { PageHeader, DataTable, Badge, Tabs, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Position = { id: string; symbol: string; side: 'BUY' | 'SELL'; qty: number; avgPrice: string; realizedPnl: string; closedAt: string };

export default function ClosedPositionsPage() {
  const { data, loading } = useApi<Position[]>('/positions?status=CLOSED');
  return (
    <div className="p-8">
      <PageHeader title="Closed positions" />
      <Tabs active="/app/positions/closed" tabs={[{ href: '/app/positions', label: 'Open' }, { href: '/app/positions/closed', label: 'Closed' }]} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No closed positions yet." />
        : <DataTable rows={data} cols={[
            { key: 's', label: 'Symbol', render: (r) => <span className="font-medium">{r.symbol}</span> },
            { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
            { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
            { key: 'a', label: 'Avg', render: (r) => <span className="font-mono">{Number(r.avgPrice).toFixed(2)}</span> },
            { key: 'p', label: 'P&L', render: (r) => <span className={`font-mono ${Number(r.realizedPnl) >= 0 ? 'text-bull' : 'text-bear'}`}>₹{Number(r.realizedPnl).toFixed(2)}</span> },
            { key: 't', label: 'Closed', render: (r) => <span className="text-ink-dim">{new Date(r.closedAt).toLocaleString('en-IN')}</span> },
          ]} />}
    </div>
  );
}
