'use client';

import { useState } from 'react';
import { PageHeader, Section, Badge, Empty } from '@/components/PageKit';
import { useApi } from '@/lib/swr';
import { api } from '@/lib/api';

type Status = { enrolled: boolean; enrolledAt: string | null; hasRecoveryCodes: boolean };

export default function MfaPage() {
  const { data, reload } = useApi<Status>('/mfa/status');
  const [otpauth, setOtpauth] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function startEnroll() {
    setBusy(true); setErr(null);
    try { const r = await api.post<{ secret: string; otpauth: string }>('/mfa/enroll', {});
      setSecret(r.secret); setOtpauth(r.otpauth); }
    catch (e: any) { setErr(e?.message ?? 'Failed'); }
    finally { setBusy(false); }
  }
  async function verify() {
    setBusy(true); setErr(null);
    try {
      const r = await api.post<{ recoveryCodes?: string[] }>('/mfa/verify', { code });
      if (r.recoveryCodes) setRecovery(r.recoveryCodes);
      setOtpauth(null); setSecret(null); setCode(''); reload();
    } catch (e: any) { setErr(e?.message ?? 'Invalid code'); }
    finally { setBusy(false); }
  }
  async function disable() {
    if (!confirm('Disable MFA? You will lose protection on trading actions.')) return;
    setBusy(true); setErr(null);
    try { await api.post('/mfa/disable', { code }); setCode(''); reload(); }
    catch (e: any) { setErr(e?.message ?? 'Invalid code'); }
    finally { setBusy(false); }
  }

  return (
    <div className="p-8 max-w-2xl">
      <PageHeader title="Two-factor authentication" subtitle="TOTP via Google Authenticator, Authy, 1Password, etc." />

      {data && (
        <Section title="Status">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm">{data.enrolled ? 'MFA is enabled' : 'MFA is not yet enabled'}</div>
              {data.enrolledAt && <div className="text-xs text-ink-mute">since {new Date(data.enrolledAt).toLocaleDateString('en-IN')}</div>}
            </div>
            <Badge tone={data.enrolled ? 'bull' : 'warn'}>{data.enrolled ? 'ON' : 'OFF'}</Badge>
          </div>
        </Section>
      )}

      {!data?.enrolled && !otpauth && (
        <Section title="Set up MFA">
          <p className="text-sm text-ink-dim">We'll show you a QR code to scan with your authenticator app, then ask for a 6-digit code to confirm.</p>
          <button disabled={busy} onClick={startEnroll} className="btn-primary mt-4">
            {busy ? 'Generating…' : 'Begin setup'}
          </button>
        </Section>
      )}

      {otpauth && (
        <Section title="Scan QR code">
          <img alt="QR" className="mx-auto bg-white p-2 rounded"
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauth)}`} />
          <div className="text-xs text-ink-mute text-center mt-3">Or enter manually:</div>
          <div className="font-mono text-center text-sm break-all bg-bg-soft p-3 rounded mt-2">{secret}</div>
          <label className="block mt-6">
            <div className="text-xs text-ink-mute mb-1">6-digit code from your app</div>
            <input className="input font-mono text-center tracking-widest text-xl" maxLength={6}
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" />
          </label>
          {err && <div className="text-bear text-sm mt-2">{err}</div>}
          <button disabled={busy || code.length !== 6} onClick={verify} className="btn-primary mt-4 w-full">
            {busy ? 'Verifying…' : 'Confirm & enable'}
          </button>
        </Section>
      )}

      {recovery && (
        <Section title="Save your recovery codes">
          <p className="text-sm text-bear">Store these securely. Each can be used once if you lose your authenticator.</p>
          <ul className="grid grid-cols-2 gap-2 mt-3 font-mono text-sm">
            {recovery.map((c) => <li key={c} className="bg-bg-soft px-3 py-2 rounded">{c}</li>)}
          </ul>
        </Section>
      )}

      {data?.enrolled && (
        <Section title="Disable MFA">
          <p className="text-sm text-ink-dim">Enter a current code to disable 2FA.</p>
          <div className="flex gap-2 mt-3">
            <input className="input font-mono" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" />
            <button disabled={busy || code.length !== 6} onClick={disable} className="btn-ghost text-bear">Disable</button>
          </div>
          {err && <div className="text-bear text-sm mt-2">{err}</div>}
        </Section>
      )}

      {!data && <Empty title="Loading…" />}
    </div>
  );
}
