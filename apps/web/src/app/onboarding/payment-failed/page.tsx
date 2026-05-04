import Link from 'next/link';

export default function PaymentFailed() {
  return (
    <div className="min-h-screen grid place-items-center px-6 bg-hero-grad">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-bear/20 grid place-items-center text-3xl text-bear">✕</div>
        <h1 className="text-2xl font-bold mt-4">Payment didn't go through</h1>
        <p className="text-ink-dim text-sm mt-2">No money was charged. If you saw a debit, it will reverse within 5–7 business days.</p>
        <div className="mt-8 flex flex-col gap-2">
          <Link href="/plans" className="btn-primary">Try again</Link>
          <Link href="/contact" className="btn-ghost">Contact support</Link>
        </div>
      </div>
    </div>
  );
}
