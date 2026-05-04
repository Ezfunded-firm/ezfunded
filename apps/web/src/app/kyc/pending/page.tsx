'use client';

import Link from 'next/link';
import { useApi } from '@/lib/swr';

export default function KycPending() {
  const { data } = useApi<any>('/kyc');
  const submittedAt = data?.submittedAt ? new Date(data.submittedAt) : null;
  const elapsedH = submittedAt ? Math.floor((Date.now() - submittedAt.getTime()) / 3600_000) : 0;
  const remainingH = Math.max(0, 24 - elapsedH);

  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-brand/20 grid place-items-center text-3xl text-brand">⏱</div>
        <h1 className="text-2xl font-bold mt-4">KYC under review</h1>
        <p className="text-ink-dim text-sm mt-2">
          {submittedAt
            ? `Submitted ${submittedAt.toLocaleString('en-IN')} · expected within ${remainingH}h`
            : 'Your KYC has been queued for review.'}
        </p>
        <div className="mt-8 grid gap-2">
          <Link href="/app" className="btn-primary">Back to dashboard</Link>
          <Link href="/contact" className="btn-ghost text-xs">Contact support</Link>
        </div>
      </div>
    </div>
  );
}
