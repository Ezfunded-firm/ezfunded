'use client';

import Link from 'next/link';
import { PageHeader, Section, Badge } from '@/components/PageKit';
import { useApi } from '@/lib/swr';

export default function KycSettings() {
  const { data, loading } = useApi<any>('/kyc');
  return (
    <div className="p-8 max-w-2xl">
      <PageHeader title="KYC details"
        subtitle="View your KYC status. To re-submit, restart the KYC flow."
        action={<Link href="/kyc" className="btn-ghost">Edit / Resubmit</Link>} />
      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data ? <div className="text-ink-mute text-sm">No KYC submitted yet.</div>
        : (
          <Section>
            <Row k="Status" v={<Badge tone={data.status === 'APPROVED' ? 'bull' : data.status === 'REJECTED' ? 'bear' : 'brand'}>{data.status}</Badge>} />
            <Row k="PAN holder" v={data.panName ?? '—'} />
            <Row k="Aadhaar (last 4)" v={data.aadhaarLast4 ? `XXXX-XXXX-${data.aadhaarLast4}` : '—'} />
            <Row k="Selfie uploaded" v={data.selfieS3Key ? 'Yes' : 'No'} />
            <Row k="Address proof" v={data.addressDocType ?? '—'} />
            <Row k="Bank verified" v={data.bank?.verifiedAt ? 'Yes' : data.bank ? 'Pending' : '—'} />
            {data.rejectionReason && <Row k="Rejection reason" v={<span className="text-bear">{data.rejectionReason}</span>} />}
            {data.submittedAt && <Row k="Submitted" v={new Date(data.submittedAt).toLocaleString('en-IN')} />}
            {data.reviewedAt && <Row k="Reviewed" v={new Date(data.reviewedAt).toLocaleString('en-IN')} />}
          </Section>
        )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between border-b border-bg-line/40 py-3 text-sm">
      <dt className="text-ink-dim">{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
