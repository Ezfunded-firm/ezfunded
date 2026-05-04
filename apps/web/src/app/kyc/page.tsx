import Link from 'next/link';
import { PageHeader, Badge } from '@/components/PageKit';

const STEPS = [
  { href: '/kyc/pan', label: 'PAN', status: 'done' },
  { href: '/kyc/aadhaar', label: 'Aadhaar', status: 'done' },
  { href: '/kyc/selfie', label: 'Selfie / liveness', status: 'doing' },
  { href: '/kyc/address', label: 'Address proof', status: 'todo' },
  { href: '/kyc/bank', label: 'Bank account', status: 'todo' },
  { href: '/kyc/review', label: 'Review & submit', status: 'todo' },
];

export default function KycHome() {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <PageHeader title="KYC verification" subtitle="Required before any payout. Takes ~5 minutes." />
      <ol className="card divide-y divide-bg-line">
        {STEPS.map((s, i) => (
          <li key={s.href} className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="h-7 w-7 rounded-full bg-bg-soft grid place-items-center text-xs">{i + 1}</span>
              <Link href={s.href} className="hover:text-brand">{s.label}</Link>
            </div>
            <Badge tone={s.status === 'done' ? 'bull' : s.status === 'doing' ? 'brand' : 'ink'}>
              {s.status.toUpperCase()}
            </Badge>
          </li>
        ))}
      </ol>
    </div>
  );
}
