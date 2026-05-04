import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PlanCard } from '@/components/PlanCard';
import { Empty } from '@/components/PageKit';
import { serverGet } from '@/lib/server-fetch';
import { ApiPlan } from '@/lib/plans';

export const dynamic = 'force-dynamic';

export default async function PlansPage() {
  const plans = (await serverGet<ApiPlan[]>('/plans', { revalidate: 30 })) ?? [];
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center mb-12">
          <span className="chip mb-4">One-time fee · No subscriptions</span>
          <h1 className="text-5xl font-bold">Choose your challenge</h1>
          <p className="text-ink-dim mt-3 max-w-2xl mx-auto">
            All plans run on the same strict, server-enforced rules.
          </p>
        </div>

        {plans.length === 0 ? (
          <Empty title="No plans available yet"
            hint="The team is preparing the catalogue. Please check back shortly."
            cta={{ href: '/contact', label: 'Notify me' }} />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((p, i) => <PlanCard key={p.id} plan={p} highlight={i === 1} />)}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
