'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KycLayout } from '@/components/KycLayout';
import { Badge } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

export default function KycReview() {
  const r = useRouter();
  const { data, loading } = useApi<any>('/kyc');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    setBusy(true); setErr(null);
    try { await api.post('/kyc/submit', {}); r.push('/kyc/pending'); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  if (loading) return <KycLayout active="/kyc/review"><div className="text-ink-mute">Loading…</div></KycLayout>;

  const items = [
    ['PAN', !!data?.panHash, data?.panName],
    ['Aadhaar (last 4)', !!data?.aadhaarHash, data?.aadhaarLast4 ? `XXXX-XXXX-${data.aadhaarLast4}` : null],
    ['Selfie', !!data?.selfieS3Key, data?.selfieS3Key ? 'Uploaded' : null],
    ['Address proof', !!data?.addressDocS3, data?.addressDocType ?? null],
    ['Bank account', !!data?.bankAccountId, data?.bank ? `····${data.bank.accountNumber.slice(-4)} · ${data.bank.ifsc}` : null],
  ] as const;
  const allDone = items.every(([, ok]) => ok);

  return (
    <KycLayout active="/kyc/review">
      <h2 className="text-2xl font-bold">Review & submit</h2>
      <p className="text-ink-dim text-sm mt-2">Confirm everything below. Once submitted, our team will review within 24 hours.</p>
      <ul className="mt-6 divide-y divide-bg-line">
        {items.map(([k, ok, sub]) => (
          <li key={k} className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium text-sm">{k}</div>
              {sub && <div className="text-xs text-ink-mute">{sub}</div>}
            </div>
            <Badge tone={ok ? 'bull' : 'warn'}>{ok ? 'OK' : 'Missing'}</Badge>
          </li>
        ))}
      </ul>
      {err && <div className="text-bear text-sm mt-3">{err}</div>}
      <button disabled={busy || !allDone} onClick={submit} className="btn-primary w-full mt-6">
        {busy ? 'Submitting…' : allDone ? 'Submit for review' : 'Complete all steps first'}
      </button>
    </KycLayout>
  );
}
