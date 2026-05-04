import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { PlanCard } from '@/components/PlanCard';
import { PLANS } from '@/lib/plans';

export default function PlansPage() {
  return (
    <>
      <Nav />
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center mb-12">
          <span className="chip mb-4">One-time fee · No subscriptions</span>
          <h1 className="text-5xl font-bold">Choose your challenge</h1>
          <p className="text-ink-dim mt-3 max-w-2xl mx-auto">
            Same trading rules across every plan. Bigger accounts, better splits as you scale.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((p) => <PlanCard key={p.code} plan={p} />)}
        </div>

        <div className="mt-20 card p-8">
          <h2 className="text-2xl font-bold mb-6">Plan comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-mute border-b border-bg-line">
                  <th className="py-3 pr-4">Feature</th>
                  {PLANS.map((p) => <th key={p.code} className="py-3 px-4">{p.name}</th>)}
                </tr>
              </thead>
              <tbody className="text-ink-dim">
                {[
                  ['Account size', PLANS.map((p) => `₹${p.accountSize.toLocaleString('en-IN')}`)],
                  ['Steps', PLANS.map((p) => p.steps)],
                  ['Profit split', PLANS.map((p) => p.splitTier1)],
                  ['Min trading days', ['7', '7', '7', '5']],
                  ['Daily DD', ['2%', '2%', '1.5%', '1.5%']],
                  ['Max DD', ['4%', '4%', '4%', '3%']],
                ].map(([label, vals]) => (
                  <tr key={label as string} className="border-b border-bg-line/50">
                    <td className="py-3 pr-4 font-medium text-ink">{label}</td>
                    {(vals as string[]).map((v, i) => <td key={i} className="py-3 px-4">{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
