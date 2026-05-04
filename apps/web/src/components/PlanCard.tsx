import Link from 'next/link';
import clsx from 'clsx';
import { Plan, inr } from '@/lib/plans';

export function PlanCard({ plan }: { plan: Plan }) {
  return (
    <div
      className={clsx(
        'card p-6 flex flex-col gap-4 relative',
        plan.highlight && 'ring-2 ring-brand shadow-[0_0_60px_-10px_rgba(124,92,255,0.6)]',
      )}
    >
      {plan.highlight && (
        <span className="absolute -top-3 left-6 chip bg-brand text-white border-brand">Most Popular</span>
      )}
      <div>
        <div className="text-ink-dim text-sm">{plan.name}</div>
        <div className="text-3xl font-bold mt-1">{inr(plan.accountSize)}</div>
        <div className="text-xs text-ink-mute">simulated account</div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold">{inr(plan.priceInr)}</span>
        <span className="text-ink-mute text-xs">one-time challenge fee</span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded bg-bg-soft px-3 py-2">
          <div className="text-ink-mute text-[10px] uppercase">Steps</div>
          <div className="font-medium">{plan.steps}</div>
        </div>
        <div className="rounded bg-bg-soft px-3 py-2">
          <div className="text-ink-mute text-[10px] uppercase">Profit Split</div>
          <div className="font-medium">{plan.splitTier1}</div>
        </div>
      </div>
      <ul className="space-y-2 text-sm text-ink-dim">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2">
            <span className="text-brand">✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link href={`/checkout?plan=${plan.code}`} className={clsx(plan.highlight ? 'btn-primary' : 'btn-ghost', 'mt-auto')}>
        Start {plan.name} Challenge
      </Link>
    </div>
  );
}
