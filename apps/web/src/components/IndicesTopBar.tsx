'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { INDICES_QUERY } from '@/lib/graphql/operations';
import { useLiveTicks, type Tick } from '@/lib/live-ticks';
import { ThemeToggle } from '@/components/ThemeToggle';

type IndexInst = { token: string; symbol: string; exchange: string; name?: string };

// Display names for the indices we surface in the strip; ordering is preserved.
const DISPLAY: Record<string, string> = {
  NIFTY: 'NIFTY 50',
  BANKNIFTY: 'BANK NIFTY',
  FINNIFTY: 'FIN NIFTY',
  SENSEX: 'SENSEX',
  MIDCPNIFTY: 'MIDCP NIFTY',
  INDIAVIX: 'INDIA VIX',
  BANKEX: 'BANKEX',
};
const ORDER = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'SENSEX'];

const NAV: Array<[string, string]> = [
  ['/app', 'Dashboard'],
  ['/app/trade', 'Terminal'],
  ['/app/positions', 'Positions'],
  ['/app/orders', 'Orders'],
  ['/app/trades', 'History'],
  ['/app/funded', 'Funded'],
  ['/app/analytics', 'Analytics'],
  ['/app/account', 'Account'],
];

export function IndicesTopBar() {
  // The scrip-master tokens for indices live in the DB; we resolve them once on mount via GraphQL.
  const { data } = useQuery<{ indices: IndexInst[] }>(INDICES_QUERY);
  const indices = data?.indices;
  const tokens = (indices ?? []).map((i) => i.token);
  const ticks = useLiveTicks(tokens);

  // Order indices by ORDER, take the first 4 that exist
  const ordered = ORDER
    .map((sym) => indices?.find((i) => i.symbol === sym))
    .filter((i): i is IndexInst => !!i)
    .slice(0, 4);

  return (
    <div className="border-b border-bg-line bg-bg-soft/80 backdrop-blur sticky top-0 z-30">
      <div className="flex items-stretch overflow-x-auto no-scrollbar">
        {/* Indices */}
        {ordered.length === 0 && (
          <div className="px-4 py-2 text-xs text-ink-mute">Loading indices…</div>
        )}
        {ordered.map((ix) => (
          <IndexCell key={ix.token} display={DISPLAY[ix.symbol] ?? ix.symbol} exchange={ix.exchange} tick={ticks[ix.token]} />
        ))}

        {/* Nav */}
        <NavStrip />
        <div className="hidden md:flex items-center px-4 gap-3 text-[10px] text-ink-mute border-l border-bg-line/60">
          <MarketStatus />
        </div>
        <div className="flex items-center px-2 border-l border-bg-line/60">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

function NavStrip() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <>
      <div className="hidden lg:flex items-center gap-1 px-3 ml-auto">
        {NAV.map(([href, label]) => {
          const active = pathname === href || (href !== '/app' && pathname?.startsWith(href + '/'));
          return (
            <Link key={href} href={href}
              className={`px-3 py-1.5 rounded text-xs ${active ? 'bg-bg-card text-ink' : 'text-ink-dim hover:text-ink hover:bg-bg-card/60'}`}>
              {label}
            </Link>
          );
        })}
      </div>
      <button
        onClick={() => setMobileOpen((v) => !v)}
        className="lg:hidden ml-auto px-3 self-stretch text-ink-mute hover:text-ink"
        aria-label="Open menu"
      >
        ≡
      </button>
      {mobileOpen && (
        <div className="lg:hidden absolute right-2 top-full mt-1 bg-bg-card border border-bg-line rounded shadow-lg p-2 z-40 min-w-[180px]">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm text-ink-dim hover:text-ink hover:bg-bg-soft rounded">
              {label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function IndexCell({ display, exchange, tick }: { display: string; exchange: string; tick?: Tick }) {
  const openRef = useRef<number | null>(null);
  const [, setTouch] = useState(0);
  useEffect(() => {
    if (tick && openRef.current == null) { openRef.current = tick.ltp; setTouch((x) => x + 1); }
  }, [tick]);

  const ltp = tick?.ltp;
  const open = openRef.current;
  const chg = ltp != null && open != null ? ltp - open : null;
  const chgPct = ltp != null && open != null && open !== 0 ? (chg! / open) * 100 : null;
  const up = chg == null ? null : chg >= 0;

  return (
    <div className="px-4 py-2 border-r border-bg-line/60 min-w-[170px] flex items-center gap-3">
      <div>
        <div className="text-[10px] uppercase tracking-wider text-ink-mute leading-tight">{exchange}</div>
        <div className="text-[12px] font-semibold leading-tight whitespace-nowrap">{display}</div>
      </div>
      <div className="ml-auto text-right">
        <div className={`text-sm font-mono font-semibold ${up == null ? 'text-ink-mute' : up ? 'text-bull' : 'text-bear'}`}>
          {ltp != null ? ltp.toFixed(2) : '—'}
        </div>
        {chg != null && chgPct != null && (
          <div className={`text-[10px] font-mono ${up ? 'text-bull' : 'text-bear'}`}>
            {up ? '+' : ''}{chg.toFixed(2)} ({up ? '+' : ''}{chgPct.toFixed(2)}%)
          </div>
        )}
      </div>
    </div>
  );
}

function MarketStatus() {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const ist = new Date(now.getTime() + (now.getTimezoneOffset() * 60_000) + (5.5 * 3600_000));
  const day = ist.getUTCDay();
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const open = day >= 1 && day <= 5 && mins >= 9 * 60 + 15 && mins < 15 * 60 + 30;
  return (
    <>
      <span className={`inline-flex items-center gap-1 ${open ? 'text-bull' : 'text-ink-mute'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-bull animate-pulse' : 'bg-ink-mute'}`} />
        {open ? 'NSE OPEN' : 'NSE CLOSED'}
      </span>
      <span className="font-mono">
        {ist.getUTCHours().toString().padStart(2, '0')}:{ist.getUTCMinutes().toString().padStart(2, '0')}:{ist.getUTCSeconds().toString().padStart(2, '0')} IST
      </span>
    </>
  );
}
