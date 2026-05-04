'use client';

import { useState } from 'react';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'general', message: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    // TODO: wire to /support/contact endpoint when public form-submit lands; for now stash to support email.
    window.location.href = `mailto:support@ezfunded.in?subject=${encodeURIComponent('[' + form.topic + '] ' + form.name)}&body=${encodeURIComponent(form.message + '\n\nFrom: ' + form.email)}`;
    setBusy(false); setDone(true);
  }

  return (
    <>
      <Nav />
      <section className="mx-auto max-w-4xl px-6 py-20">
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h1 className="text-4xl font-bold">Contact us</h1>
            <p className="text-ink-dim mt-3">We typically reply within 24 hours on weekdays.</p>
            <ul className="mt-8 space-y-4 text-sm">
              <li><div className="text-ink-mute text-xs uppercase">Support</div><div className="text-ink">support@ezfunded.in</div></li>
              <li><div className="text-ink-mute text-xs uppercase">Privacy</div><div className="text-ink">privacy@ezfunded.in</div></li>
              <li><div className="text-ink-mute text-xs uppercase">Refunds</div><div className="text-ink">refunds@ezfunded.in</div></li>
              <li><div className="text-ink-mute text-xs uppercase">Press</div><div className="text-ink">press@ezfunded.in</div></li>
            </ul>
          </div>
          <form onSubmit={submit} className="card p-6 space-y-3">
            <Field label="Your name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
            <Field label="Email" type="email" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} required />
            <label className="block">
              <div className="text-xs text-ink-mute mb-1">Topic</div>
              <select className="input" value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}>
                <option value="general">General</option>
                <option value="account">Account / KYC</option>
                <option value="payout">Payout</option>
                <option value="bug">Bug report</option>
                <option value="press">Press / partnership</option>
              </select>
            </label>
            <label className="block">
              <div className="text-xs text-ink-mute mb-1">Message</div>
              <textarea className="input min-h-[120px]" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} required />
            </label>
            <button disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : done ? 'Opened in mail' : 'Send'}</button>
          </form>
        </div>
      </section>
      <Footer />
    </>
  );
}

function Field({ label, value, onChange, type = 'text', required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <div className="text-xs text-ink-mute mb-1">{label}</div>
      <input type={type} className="input" value={value} onChange={(e) => onChange(e.target.value)} required={required} />
    </label>
  );
}
