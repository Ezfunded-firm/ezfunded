import { PageHeader } from '@/components/PageKit';
import { PlanCard } from '@/components/PlanCard';
import { PLANS } from '@/lib/plans';

export default function BuyChallenge() {
  return (
    <div className="p-8">
      <PageHeader title="Buy a new challenge" subtitle="Multiple challenges per account are isolated and tracked separately." />
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PLANS.map((p) => <PlanCard key={p.code} plan={p} />)}
      </div>
    </div>
  );
}
