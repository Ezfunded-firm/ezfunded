'use client';

import Link from 'next/link';
import { useApi } from '@/lib/swr';

export default function KycRejected() {
  const { data } = useApi<any>('/kyc');
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-bear/20 grid place-items-center text-3xl text-bear">!</div>
        <h1 className="text-2xl font-bold mt-4">KYC rejected</h1>
        {data?.rejectionReason && (
          <div className="mt-4 bg-bg-soft border border-bg-line text-left text-sm p-4 rounded">
            <div className="text-ink-mute text-xs uppercase mb-1">Reason</div>
            <div>{data.rejectionReason}</div>
          </div>
        )}
        <p className="text-ink-dim text-sm mt-4">Fix the issue above and resubmit. There's no charge for resubmissions.</p>
        <div className="mt-8 grid gap-2">
          <Link href="/kyc" className="btn-primary">Resubmit KYC</Link>
          <Link href="/contact" className="btn-ghost text-xs">Contact support</Link>
        </div>
      </div>
    </div>
  );
}
