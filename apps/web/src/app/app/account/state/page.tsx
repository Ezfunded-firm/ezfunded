import { PageHeader, Section, Tabs, Badge } from '@/components/PageKit';

const tabs = [
  { href: '/app/account', label: 'Overview' },
  { href: '/app/account/state', label: 'Rule State' },
  { href: '/app/account/progress', label: 'Phase Progress' },
];

const RULES = [
  ['Mandatory SL within 15s', 'ok'], ['Max risk 1.0%/trade', 'ok'], ['Max 6 trades/day', 'ok'],
  ['Max 3 open positions', 'ok'], ['Daily DD ≤ 2%', 'ok'], ['Trailing DD ≤ 4%', 'ok'],
  ['Best-day cap ≤ 25%', 'warn'], ['No hedge same symbol', 'ok'], ['Intraday only (3:20 SQ-off)', 'ok'],
  ['News blackout 15m', 'ok'], ['Order rate ≤ 15/min', 'ok'], ['No bots / algos', 'ok'],
];

export default function RuleState() {
  return (
    <div className="p-8">
      <PageHeader title="Rule state" subtitle="Real-time enforcement status — all rules are server-checked." />
      <Tabs tabs={tabs} active="/app/account/state" />
      <Section title="Universal rules">
        <ul className="grid md:grid-cols-2 gap-2 text-sm">
          {RULES.map(([k, s]) => (
            <li key={k} className="flex justify-between bg-bg-soft px-3 py-2 rounded">
              <span className="text-ink-dim">{k}</span>
              <Badge tone={s === 'ok' ? 'bull' : 'warn'}>{s.toUpperCase()}</Badge>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
