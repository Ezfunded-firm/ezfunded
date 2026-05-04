'use client';

import { PageHeader, DataTable, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

type Session = { id: string; ip: string | null; userAgent: string | null; geo: string | null; createdAt: string; expiresAt: string };

export default function DevicesPage() {
  const { data, loading, reload } = useApi<Session[]>('/auth/sessions');

  async function revoke(id: string) {
    if (!confirm('Revoke this device? You will be signed out on it.')) return;
    await api.post(`/auth/sessions/${id}/revoke`, {}); reload();
  }

  return (
    <div className="p-8">
      <PageHeader title="Trusted devices" subtitle="Active sessions across all devices. Revoke any you don't recognise." />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No active sessions." />
        : <DataTable rows={data} cols={[
            { key: 'd', label: 'Device', render: (r) => <span className="text-xs text-ink-dim truncate max-w-[300px] inline-block">{r.userAgent ?? '—'}</span> },
            { key: 'i', label: 'IP', render: (r) => <span className="font-mono">{r.ip ?? '—'}</span> },
            { key: 'g', label: 'Location', render: (r) => r.geo ?? '—' },
            { key: 'c', label: 'Signed in', render: (r) => <span className="text-ink-dim">{new Date(r.createdAt).toLocaleString('en-IN')}</span> },
            { key: 'e', label: 'Expires', render: (r) => <Badge tone="ink">{new Date(r.expiresAt).toLocaleDateString('en-IN')}</Badge> },
            { key: 'x', label: '', render: (r) => <button onClick={() => revoke(r.id)} className="text-bear text-xs">Revoke</button> },
          ]} />}
    </div>
  );
}
