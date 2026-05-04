'use client';

import Link from 'next/link';
import { PageHeader, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

export default function KycHome() {
  const { data, loading } = useApi<any>('/kyc');
  const r = data;

  const steps = [
    { href: '/kyc/pan', label: 'PAN', done: !!r?.panHash },
    { href: '/kyc/aadhaar', label: 'Aadhaar', done: !!r?.aadhaarHash },
    { href: '/kyc/selfie', label: 'Selfie / liveness', done: !!r?.selfieS3Key },
    { href: '/kyc/address', label: 'Address proof', done: !!r?.addressDocS3 },
    { href: '/kyc/bank', label: 'Bank account', done: !!r?.bankAccountId },
    { href: '/kyc/review', label: 'Review & submit', done: r?.status === 'IN_REVIEW' || r?.status === 'APPROVED' },
  ];

  return (
    <div className="mx-auto max-w-2xl p-8">
      <PageHeader title="KYC verification" subtitle={r?.status ? `Status: ${r.status}` : 'Required before payouts'} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !r ? <Empty title="Not started" hint="Begin with PAN." cta={{ href: '/kyc/pan', label: 'Start KYC' }} />
        : (
          <ol className="card divide-y divide-bg-line">
            {steps.map((s, i) => (
              <li key={s.href} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="h-7 w-7 rounded-full bg-bg-soft grid place-items-center text-xs">{i + 1}</span>
                  <Link href={s.href} className="hover:text-brand">{s.label}</Link>
                </div>
                <Badge tone={s.done ? 'bull' : 'ink'}>{s.done ? 'DONE' : 'TODO'}</Badge>
              </li>
            ))}
          </ol>
        )}
    </div>
  );
}
