'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

type Event = { id: string; ip: string | null; userAgent: string | null; geo: string | null; success: boolean; reason: string | null; at: string };

export default function LoginHistory() {
  const { data, loading } = useApi<Event[]>('/auth/login-history');
  return (
    <div className="p-8">
      <PageHeader title="Login history" subtitle="Last 30 sign-in attempts." />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No history yet." />
        : <DataTable rows={data} cols={[
            { key: 'a', label: 'When', render: (r) => <span className="text-ink-dim">{new Date(r.at).toLocaleString('en-IN')}</span> },
            { key: 's', label: 'Result', render: (r) => <Badge tone={r.success ? 'bull' : 'bear'}>{r.success ? 'OK' : 'FAILED'}</Badge> },
            { key: 'i', label: 'IP', render: (r) => <span className="font-mono">{r.ip ?? '—'}</span> },
            { key: 'g', label: 'Location', render: (r) => r.geo ?? '—' },
            { key: 'u', label: 'Device', render: (r) => <span className="text-ink-dim text-xs truncate max-w-[200px] inline-block">{r.userAgent ?? '—'}</span> },
            { key: 'r', label: 'Reason', render: (r) => r.reason ?? '' },
          ]} />}
    </div>
  );
}
