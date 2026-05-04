import Link from 'next/link';

export function Nav() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-bg/70 border-b border-bg-line">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand to-brand-alt" />
          <span className="font-bold text-lg">EzFunded</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-ink-dim">
          <Link href="/plans" className="hover:text-ink">Plans</Link>
          <Link href="/rules" className="hover:text-ink">Rules</Link>
          <Link href="/faq" className="hover:text-ink">FAQ</Link>
          <Link href="/about" className="hover:text-ink">About</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost text-sm">Login</Link>
          <Link href="/plans" className="btn-primary text-sm">Get Funded</Link>
        </div>
      </div>
    </header>
  );
}
