import { PageHeader } from '@/components/AdminShell';

export default function OpsHome() {
  return (
    <>
      <PageHeader title="Ops dashboard" subtitle="Real-time platform health." />
      <div className="px-8 grid md:grid-cols-4 gap-4">
        {[
          ['Active users', '184'],
          ['Active orders', '47'],
          ['Pending payouts', '₹1,28,400'],
          ['Fraud flags 24h', '3'],
          ['Tick feed', 'Healthy'],
          ['Simulator P&L (24h)', '+₹4.2L'],
          ['Revenue today', '₹3,12,000'],
          ['Open KYC reviews', '12'],
        ].map(([k, v]) => (
          <div key={k} className="card p-5">
            <div className="text-ink-mute text-xs uppercase">{k}</div>
            <div className="text-xl font-semibold mt-1">{v}</div>
          </div>
        ))}
      </div>
    </>
  );
}
