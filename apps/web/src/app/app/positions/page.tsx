'use client';

import { PageHeader, DataTable, Badge, Tabs, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Position = { id: string; symbol: string; side: 'BUY' | 'SELL'; qty: number; avgPrice: string; stopLoss: string | null; status: string; openedAt: string };

export default function PositionsPage() {
  const { data, loading } = useApi<Position[]>('/positions?status=OPEN');
  return (
    <div className="p-8">
      <PageHeader title="Positions" subtitle="Open positions update via Socket.IO." />
      <Tabs active="/app/positions" tabs={[{ href: '/app/positions', label: 'Open' }, { href: '/app/positions/closed', label: 'Closed' }]} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No open positions." />
        : <DataTable
            rows={data}
            cols={[
              { key: 's', label: 'Symbol', render: (r) => <span className="font-medium">{r.symbol}</span> },
              { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
              { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
              { key: 'a', label: 'Avg', render: (r) => <span className="font-mono">{Number(r.avgPrice).toFixed(2)}</span> },
              { key: 'sl', label: 'SL', render: (r) => <span className="font-mono">{r.stopLoss ? Number(r.stopLoss).toFixed(2) : '—'}</span> },
              { key: 't', label: 'Opened', render: (r) => <span className="text-ink-dim">{new Date(r.openedAt).toLocaleString('en-IN')}</span> },
            ]}
          />}
    </div>
  );
}
