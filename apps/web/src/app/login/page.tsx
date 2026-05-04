'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center text-ink-mute text-sm">Loading…</div>}>
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API}/auth/config`).then((r) => r.json()).then((c) => setGoogleEnabled(!!c.google)).catch(() => setGoogleEnabled(false));
    if (params.get('error') === 'google_not_configured') setError('Google login is not configured on this server.');
  }, [params]);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const res = await fetch(`${API}/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error((await res.json()).message ?? 'Failed to send OTP');
      setStage('otp');
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const res = await fetch(`${API}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error((await res.json()).message ?? 'Invalid code');
      router.push('/app');
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-hero-grad">
      <div className="w-full max-w-md card p-8">
        <Link href="/" className="flex items-center gap-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand to-brand-alt" />
          <span className="font-bold text-lg">EzFunded</span>
        </Link>

        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-ink-dim text-sm mt-1">Login to continue your challenge.</p>

        {googleEnabled && (
          <>
            <a href={`${API}/auth/google`} className="btn-ghost w-full mt-6 gap-3 inline-flex items-center justify-center">
              <GoogleIcon />
              Continue with Google
            </a>
            <div className="my-6 flex items-center gap-3 text-xs text-ink-mute">
              <div className="flex-1 h-px bg-bg-line" /> OR <div className="flex-1 h-px bg-bg-line" />
            </div>
          </>
        )}
        {googleEnabled === false && (
          <div className="mt-6 mb-2 text-xs text-ink-mute text-center">Google login is unavailable. Use email-OTP below.</div>
        )}

        {stage === 'email' ? (
          <form onSubmit={requestOtp} className="space-y-3">
            <label className="block text-sm text-ink-dim">Email address</label>
            <input
              type="email" required
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
            />
            <button disabled={busy} className="btn-primary w-full">
              {busy ? 'Sending…' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-3">
            <div className="text-sm text-ink-dim">
              We sent a 6-digit code to <span className="text-ink">{email}</span>
            </div>
            <input
              inputMode="numeric" pattern="\d{6}" required maxLength={6}
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="input text-center text-2xl tracking-[0.5em] font-mono"
            />
            <button disabled={busy || code.length !== 6} className="btn-primary w-full">
              {busy ? 'Verifying…' : 'Verify & Login'}
            </button>
            <button type="button" onClick={() => setStage('email')} className="text-xs text-ink-mute hover:text-ink w-full">
              ← Use a different email
            </button>
          </form>
        )}

        {error && <div className="mt-4 text-sm text-bear">{error}</div>}

        <p className="text-xs text-ink-mute mt-8 text-center">
          By continuing you accept the <Link href="/legal/terms" className="underline">Terms</Link> and{' '}
          <Link href="/legal/risk-disclosure" className="underline">Risk Disclosure</Link>.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path fill="#FFC107" d="M17.6 9.2l-.1-1H9v3.4h4.8c-.2 1.2-1.4 3.5-4.8 3.5-2.9 0-5.3-2.4-5.3-5.4S6.1 4.3 9 4.3c1.7 0 2.8.7 3.4 1.3l2.3-2.3C13.3 1.9 11.3 1 9 1 4.6 1 1 4.6 1 9s3.6 8 8 8c4.6 0 7.6-3.2 7.6-7.8z" />
    </svg>
  );
}
