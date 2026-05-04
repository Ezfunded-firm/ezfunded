import { PageHeader, Badge } from '@/components/PageKit';
import { NOTIFICATIONS } from '@/lib/mock';

export default function NotifCenter() {
  return (
    <div className="p-8 max-w-3xl">
      <PageHeader title="Notifications"
        action={<button className="btn-ghost">Mark all read</button>} />
      <ul className="space-y-2">
        {NOTIFICATIONS.map((n) => (
          <li key={n.id} className={`card p-4 flex items-start gap-3 ${!n.read ? 'border-brand/30' : ''}`}>
            <Badge tone={n.kind === 'security' ? 'warn' : n.kind === 'payout' ? 'bull' : 'brand'}>{n.kind}</Badge>
            <div className="flex-1">
              <div className={n.read ? 'text-ink-dim' : ''}>{n.title}</div>
              <div className="text-xs text-ink-mute mt-1">{n.at}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
