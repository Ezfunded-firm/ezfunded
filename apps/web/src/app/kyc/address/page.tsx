'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KycLayout } from '@/components/KycLayout';
import { api } from '@/lib/api';

const TYPES = ['Aadhaar', 'Passport', 'Driving licence', 'Voter ID', 'Utility bill'];

export default function KycAddress() {
  const r = useRouter();
  const [type, setType] = useState(TYPES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    if (!file) return;
    setBusy(true); setErr(null);
    try {
      // In production: upload to S3 via signed URL, then POST the s3Key.
      const s3Key = `kyc/address/${Date.now()}-${file.name}`;
      await api.post('/kyc/address', { s3Key, type });
      r.push('/kyc/bank');
    } catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <KycLayout active="/kyc/address">
      <h2 className="text-2xl font-bold">Address proof</h2>
      <p className="text-ink-dim text-sm mt-2">Step 4 — upload one document showing your current address (last 3 months).</p>
      <div className="mt-6 space-y-3">
        <label className="block">
          <div className="text-xs text-ink-mute mb-1">Document type</div>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="block">
          <div className="text-xs text-ink-mute mb-1">File (PDF or JPG, max 5MB)</div>
          <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="input file:bg-bg-card file:text-ink file:border-0 file:rounded file:px-3 file:py-1.5 file:mr-3" />
        </label>
        {err && <div className="text-bear text-sm">{err}</div>}
        <button disabled={busy || !file} onClick={submit} className="btn-primary">
          {busy ? 'Uploading…' : 'Continue'}
        </button>
      </div>
    </KycLayout>
  );
}
