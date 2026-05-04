'use client';

import { PageHeader, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

type Notif = { id: string; category: string; title: string; body: string | null; read: boolean; createdAt: string };

export default function NotifCenter() {
  const { data, loading, reload } = useApi<Notif[]>('/notifications');

  async function markAll() { await api.post('/notifications/read-all', {}); reload(); }

  return (
    <div className="p-8 max-w-3xl">
      <PageHeader title="Notifications" action={<button className="btn-ghost" onClick={markAll}>Mark all read</button>} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No notifications yet." />
        : <ul className="space-y-2">
            {data.map((n) => (
              <li key={n.id} className={`card p-4 flex items-start gap-3 ${!n.read ? 'border-brand/30' : ''}`}>
                <Badge tone={n.category === 'SECURITY' ? 'warn' : n.category === 'PAYOUT' ? 'bull' : 'brand'}>{n.category}</Badge>
                <div className="flex-1">
                  <div className={n.read ? 'text-ink-dim' : ''}>{n.title}</div>
                  {n.body && <div className="text-xs text-ink-mute mt-1">{n.body}</div>}
                  <div className="text-xs text-ink-mute mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</div>
                </div>
              </li>
            ))}
          </ul>}
    </div>
  );
}
