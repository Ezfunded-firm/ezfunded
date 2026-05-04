import Link from 'next/link';
import clsx from 'clsx';
import { ApiPlan, inr } from '@/lib/plans';

export function PlanCard({ plan, highlight }: { plan: ApiPlan; highlight?: boolean }) {
  return (
    <div
      className={clsx(
        'card p-6 flex flex-col gap-4 relative',
        highlight && 'ring-2 ring-brand shadow-[0_0_60px_-10px_rgba(124,92,255,0.6)]',
      )}
    >
      {highlight && (
        <span className="absolute -top-3 left-6 chip bg-brand text-white border-brand">Most Popular</span>
      )}
      <div>
        <div className="text-ink-dim text-sm">{plan.name}</div>
        <div className="text-3xl font-bold mt-1">{inr(plan.accountSizeInr)}</div>
        <div className="text-xs text-ink-mute">simulated account</div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold">{inr(plan.feeInr)}</span>
        <span className="text-ink-mute text-xs">+ {plan.gstPct}% GST</span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded bg-bg-soft px-3 py-2">
          <div className="text-ink-mute text-[10px] uppercase">Steps</div>
          <div className="font-medium">{plan.steps}-Step</div>
        </div>
        <div className="rounded bg-bg-soft px-3 py-2">
          <div className="text-ink-mute text-[10px] uppercase">Profit Split</div>
          <div className="font-medium">{plan.splitPctTrader} / {100 - plan.splitPctTrader}</div>
        </div>
      </div>
      {plan.description && <p className="text-sm text-ink-dim">{plan.description}</p>}
      {Array.isArray(plan.features) && plan.features.length > 0 && (
        <ul className="space-y-2 text-sm text-ink-dim">
          {plan.features.map((f, i) => (
            <li key={i} className="flex gap-2"><span className="text-brand">✓</span><span>{String(f)}</span></li>
          ))}
        </ul>
      )}
      <Link href={`/onboarding/checkout?plan=${plan.code}`} className={clsx(highlight ? 'btn-primary' : 'btn-ghost', 'mt-auto')}>
        Start {plan.name}
      </Link>
    </div>
  );
}
