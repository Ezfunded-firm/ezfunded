import { PageHeader, Section, Tabs } from '@/components/PageKit';

const tabs = [
  { href: '/app/account', label: 'Overview' },
  { href: '/app/account/state', label: 'Rule State' },
  { href: '/app/account/progress', label: 'Phase Progress' },
];

export default function PhaseProgress() {
  return (
    <div className="p-8">
      <PageHeader title="Phase progress" />
      <Tabs tabs={tabs} active="/app/account/progress" />
      {[
        { label: 'Step 1', target: 8, current: 4.2, dd: 1.4 },
        { label: 'Step 2', target: 5, current: 0, dd: 0 },
      ].map((p) => (
        <Section key={p.label} title={p.label}>
          <div className="text-sm text-ink-dim mb-2">Profit target {p.current}% / {p.target}%</div>
          <div className="h-2 rounded bg-bg-soft overflow-hidden">
            <div className="h-full bg-brand" style={{ width: `${(p.current / p.target) * 100}%` }} />
          </div>
          <div className="text-xs text-ink-mute mt-2">Drawdown used {p.dd}% / 4%</div>
        </Section>
      ))}
    </div>
  );
}
