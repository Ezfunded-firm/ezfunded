import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-bg-line mt-24">
      <div className="mx-auto max-w-7xl px-6 py-12 grid gap-8 md:grid-cols-4 text-sm">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand to-brand-alt" />
            <span className="font-bold">EzFunded</span>
          </div>
          <p className="text-ink-mute">Skill-based prop trading challenges on a simulated environment fed by live NSE/BSE data via Angel One SmartAPI.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Product</h4>
          <ul className="space-y-2 text-ink-dim">
            <li><Link href="/plans">Plans</Link></li>
            <li><Link href="/rules">Trading Rules</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-ink-dim">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Legal</h4>
          <ul className="space-y-2 text-ink-dim">
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/risk">Risk Disclosure</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-bg-line py-6 text-center text-xs text-ink-mute">
        © {new Date().getFullYear()} EzFunded. Simulated trading on real-time market data. Not a broker. Not investment advice.
      </div>
    </footer>
  );
}
