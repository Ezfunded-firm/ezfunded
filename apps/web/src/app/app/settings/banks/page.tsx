'use client';

import { useState } from 'react';
import { PageHeader, DataTable, Badge, Empty, Section } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

type Bank = { id: string; accountNumber: string; ifsc: string; holderName: string; isPrimary: boolean; verifiedAt: string | null };

export default function BanksPage() {
  const { data, loading, reload } = useApi<Bank[]>('/banks');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ accountNumber: '', ifsc: '', holderName: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.post('/banks', form); setForm({ accountNumber: '', ifsc: '', holderName: '' }); setOpen(false); reload(); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }
  async function setPrimary(id: string) { await api.patch(`/banks/${id}/primary`, {}); reload(); }
  async function remove(id: string) { if (!confirm('Remove this bank account?')) return; await api.del(`/banks/${id}`); reload(); }

  return (
    <div className="p-8">
      <PageHeader title="Bank accounts" subtitle="Used for payouts. Primary account must match KYC." action={
        <button className="btn-primary" onClick={() => setOpen((o) => !o)}>{open ? 'Cancel' : '+ Add bank'}</button>
      } />

      {open && (
        <Section title="Add bank account">
          <form onSubmit={add} className="grid md:grid-cols-3 gap-3">
            <input className="input font-mono" placeholder="Account number" value={form.accountNumber}
              onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value.replace(/\D/g, '') }))} />
            <input className="input font-mono" placeholder="IFSC" value={form.ifsc}
              onChange={(e) => setForm((f) => ({ ...f, ifsc: e.target.value.toUpperCase() }))} />
            <input className="input" placeholder="Holder name" value={form.holderName}
              onChange={(e) => setForm((f) => ({ ...f, holderName: e.target.value }))} />
            {err && <div className="md:col-span-3 text-bear text-sm">{err}</div>}
            <button disabled={busy} className="btn-primary md:col-span-3">{busy ? 'Adding…' : 'Add'}</button>
          </form>
        </Section>
      )}

      {loading ? <div className="text-ink-mute text-sm">Loading…</div>
        : !data?.length ? <Empty title="No bank accounts yet." hint="Add one to enable payouts." />
        : <DataTable rows={data} cols={[
            { key: 'h', label: 'Holder', render: (r) => r.holderName },
            { key: 'a', label: 'Account', render: (r) => <span className="font-mono">····{r.accountNumber.slice(-4)}</span> },
            { key: 'i', label: 'IFSC', render: (r) => <span className="font-mono">{r.ifsc}</span> },
            { key: 'v', label: 'Verified', render: (r) => r.verifiedAt ? <Badge tone="bull">YES</Badge> : <Badge tone="warn">PENDING</Badge> },
            { key: 'p', label: 'Primary', render: (r) => r.isPrimary ? <Badge tone="brand">PRIMARY</Badge> : <button onClick={() => setPrimary(r.id)} className="text-xs text-brand hover:underline">Make primary</button> },
            { key: 'x', label: '', render: (r) => !r.isPrimary && <button onClick={() => remove(r.id)} className="text-bear text-xs">Remove</button> },
          ]} />}
    </div>
  );
}
