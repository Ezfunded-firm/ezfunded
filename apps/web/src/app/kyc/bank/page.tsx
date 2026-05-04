'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KycLayout } from '@/components/KycLayout';
import { api } from '@/lib/api';

export default function KycBank() {
  const r = useRouter();
  const [form, setForm] = useState({ accountNumber: '', ifsc: '', holderName: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.post('/kyc/bank', form); r.push('/kyc/review'); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }

  return (
    <KycLayout active="/kyc/bank">
      <h2 className="text-2xl font-bold">Bank account</h2>
      <p className="text-ink-dim text-sm mt-2">Step 5 — payouts will land here. Account holder name must match your PAN.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Field label="Account number" value={form.accountNumber} onChange={(v) => setForm((f) => ({ ...f, accountNumber: v.replace(/\D/g, '') }))} mono />
        <Field label="IFSC" value={form.ifsc} onChange={(v) => setForm((f) => ({ ...f, ifsc: v.toUpperCase() }))} mono />
        <Field label="Account holder name" value={form.holderName} onChange={(v) => setForm((f) => ({ ...f, holderName: v }))} />
        {err && <div className="text-bear text-sm">{err}</div>}
        <button disabled={busy} className="btn-primary">{busy ? 'Verifying…' : 'Continue'}</button>
        <div className="text-[10px] text-ink-mute mt-2">A ₹1 penny-drop will be sent to confirm the account is active.</div>
      </form>
    </KycLayout>
  );
}

function Field({ label, value, onChange, mono }: { label: string; value: string; onChange: (v: string) => void; mono?: boolean }) {
  return (
    <label className="block">
      <div className="text-xs text-ink-mute mb-1">{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={`input ${mono ? 'font-mono' : ''}`} />
    </label>
  );
}
