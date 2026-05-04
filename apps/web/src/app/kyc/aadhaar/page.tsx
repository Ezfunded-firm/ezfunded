'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KycLayout } from '@/components/KycLayout';
import { api } from '@/lib/api';

export default function KycAadhaar() {
  const r = useRouter();
  const [aadhaar, setAadhaar] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.post('/kyc/aadhaar', { aadhaarNumber: aadhaar }); r.push('/kyc/selfie'); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <KycLayout active="/kyc/aadhaar">
      <h2 className="text-2xl font-bold">Aadhaar verification</h2>
      <p className="text-ink-dim text-sm mt-2">Step 2 — only the last 4 digits will be visible after verification. Full number is hashed and never stored in plain text.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <label className="block">
          <div className="text-xs text-ink-mute mb-1">Aadhaar number</div>
          <input className="input font-mono tracking-widest text-center" maxLength={12}
            value={aadhaar} onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
            placeholder="XXXX XXXX XXXX" />
        </label>
        {err && <div className="text-bear text-sm">{err}</div>}
        <button disabled={busy || aadhaar.length !== 12} className="btn-primary">
          {busy ? 'Verifying…' : 'Continue'}
        </button>
      </form>
    </KycLayout>
  );
}
