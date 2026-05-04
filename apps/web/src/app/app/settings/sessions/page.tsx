import { PageHeader, DataTable, Badge } from '@/components/PageKit';

const SESSIONS = [
  { device: 'Chrome · macOS', ip: '203.0.113.42', loc: 'Mumbai, IN', last: '2 min ago', current: true },
  { device: 'Safari · iPhone', ip: '203.0.113.78', loc: 'Pune, IN', last: '3 hours ago', current: false },
];

export default function Sessions() {
  return (
    <div className="p-8">
      <PageHeader title="Active sessions" subtitle="Revoke any session you don't recognize." />
      <DataTable
        rows={SESSIONS}
        cols={[
          { key: 'd', label: 'Device', render: (r) => <span>{r.device} {r.current && <Badge tone="brand">This device</Badge>}</span> },
          { key: 'i', label: 'IP', render: (r) => <span className="font-mono">{r.ip}</span> },
          { key: 'l', label: 'Location', render: (r) => r.loc },
          { key: 't', label: 'Last seen', render: (r) => <span className="text-ink-dim">{r.last}</span> },
          { key: 'a', label: '', render: (r) => !r.current && <button className="text-bear text-xs">Revoke</button> },
        ]}
      />
    </div>
  );
}
