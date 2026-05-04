import { PageHeader, Empty } from '@/components/PageKit';
import { PlanCard } from '@/components/PlanCard';
import { serverGet } from '@/lib/server-fetch';
import { ApiPlan } from '@/lib/plans';

export const dynamic = 'force-dynamic';

export default async function BuyChallenge() {
  const plans = (await serverGet<ApiPlan[]>('/plans', { revalidate: 30 })) ?? [];
  return (
    <div className="p-8">
      <PageHeader title="Buy a new challenge" subtitle="Multiple challenges per account are isolated and tracked separately." />
      {plans.length === 0
        ? <Empty title="No plans available" hint="The admin has not activated any plans yet." />
        : <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">{plans.map((p, i) => <PlanCard key={p.id} plan={p} highlight={i === 1} />)}</div>}
    </div>
  );
}
