'use client';

import { useEffect, useState } from 'react';
import { PageHeader, Section } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

export default function Profile() {
  const { data: me } = useApi<any>('/auth/me');
  const { data: profile } = useApi<any>('/me');
  const [form, setForm] = useState({ fullName: '', handle: '', city: '', state: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.profile) {
      setForm({
        fullName: profile.profile.fullName ?? '',
        handle: profile.profile.handle ?? '',
        city: profile.profile.city ?? '',
        state: profile.profile.state ?? '',
      });
    }
  }, [profile]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try { await api.patch('/me/profile', form); setMsg('Saved'); }
    catch (err: any) { setMsg(err?.message ?? 'Save failed'); }
    finally { setBusy(false); }
  }

  return (
    <div className="p-8 max-w-2xl">
      <PageHeader title="Profile" />
      <Section title="Personal">
        <form onSubmit={save} className="grid md:grid-cols-2 gap-4">
          <Field label="Display name" value={form.fullName} onChange={(v) => setForm((f) => ({ ...f, fullName: v }))} />
          <Field label="Public handle" value={form.handle} onChange={(v) => setForm((f) => ({ ...f, handle: v }))} />
          <Field label="City" value={form.city} onChange={(v) => setForm((f) => ({ ...f, city: v }))} />
          <Field label="State" value={form.state} onChange={(v) => setForm((f) => ({ ...f, state: v }))} />
          <div>
            <div className="text-xs text-ink-mute mb-1">Email</div>
            <input className="input" value={me?.email ?? ''} disabled />
          </div>
          <div className="md:col-span-2">
            <button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save'}</button>
            {msg && <span className="ml-3 text-xs text-ink-dim">{msg}</span>}
          </div>
        </form>
      </Section>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <div className="text-xs text-ink-mute mb-1">{label}</div>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
