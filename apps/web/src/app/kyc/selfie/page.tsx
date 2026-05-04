'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KycLayout } from '@/components/KycLayout';
import { api } from '@/lib/api';

export default function KycSelfie() {
  const r = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [captured, setCaptured] = useState(false);

  async function submit() {
    setBusy(true); setErr(null);
    try {
      // In production: open Hyperverge SDK, get s3Key + livenessScore back.
      // Here we POST the placeholder reference; the admin reviews the actual capture.
      await api.post('/kyc/selfie', { s3Key: `pending-upload-${Date.now()}`, livenessScore: 0 });
      r.push('/kyc/address');
    } catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <KycLayout active="/kyc/selfie">
      <h2 className="text-2xl font-bold">Selfie + liveness</h2>
      <p className="text-ink-dim text-sm mt-2">Step 3 — we use Hyperverge for liveness detection. In production this opens a camera SDK; in dev we just record the intent.</p>
      <div className="mt-6 aspect-square max-w-xs mx-auto rounded-xl bg-bg-soft border-2 border-dashed border-bg-line grid place-items-center text-ink-mute text-sm">
        {captured ? '✓ Captured' : 'Camera SDK placeholder'}
      </div>
      <div className="mt-6 flex gap-3 justify-center">
        <button onClick={() => setCaptured(true)} className="btn-ghost">Simulate capture</button>
        <button disabled={busy || !captured} onClick={submit} className="btn-primary">
          {busy ? 'Submitting…' : 'Continue'}
        </button>
      </div>
      {err && <div className="text-bear text-sm mt-3 text-center">{err}</div>}
    </KycLayout>
  );
}
