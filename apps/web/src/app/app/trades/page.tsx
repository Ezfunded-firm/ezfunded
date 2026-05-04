'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Trade = { id: string; symbol: string; side: 'BUY' | 'SELL'; qty: number; price: string; pnl: string; slippageBps: number; executedAt: string };

export default function TradesPage() {
  const { data, loading } = useApi<Trade[]>('/trades');
  return (
    <div className="p-8">
      <PageHeader title="Trade History" subtitle="Every fill with slippage and tick-snapshot replay." />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No trades yet." />
        : <DataTable rows={data} cols={[
            { key: 's', label: 'Symbol', render: (r) => <span className="font-medium">{r.symbol}</span> },
            { key: 'd', label: 'Side', render: (r) => <Badge tone={r.side === 'BUY' ? 'bull' : 'bear'}>{r.side}</Badge> },
            { key: 'q', label: 'Qty', render: (r) => <span className="font-mono">{r.qty}</span> },
            { key: 'p', label: 'Price', render: (r) => <span className="font-mono">{Number(r.price).toFixed(2)}</span> },
            { key: 'pnl', label: 'P&L', render: (r) => <span className={`font-mono ${Number(r.pnl) >= 0 ? 'text-bull' : 'text-bear'}`}>₹{Number(r.pnl).toFixed(2)}</span> },
            { key: 'sl', label: 'Slip', render: (r) => <span className="text-ink-dim font-mono">{r.slippageBps}bps</span> },
            { key: 'a', label: 'When', render: (r) => <span className="text-ink-dim">{new Date(r.executedAt).toLocaleString('en-IN')}</span> },
          ]} />}
    </div>
  );
}
