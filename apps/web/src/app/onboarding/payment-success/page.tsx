import Link from 'next/link';

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-bull/20 grid place-items-center text-3xl text-bull">✓</div>
        <h1 className="text-2xl font-bold mt-4">Payment received</h1>
        <p className="text-ink-dim text-sm mt-2">Your purchase is confirmed. The 48-hour cooling period starts now.</p>
        <p className="text-ink-mute text-xs mt-4">Use this time to read the trading rules carefully and set up your KYC if you haven't yet.</p>
        <div className="mt-8 flex flex-col gap-2">
          <Link href="/onboarding/cooling" className="btn-primary">View cooling timer</Link>
          <Link href="/kyc" className="btn-ghost">Continue KYC</Link>
        </div>
      </div>
    </div>
  );
}
