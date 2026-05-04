import Link from 'next/link';
import clsx from 'clsx';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {subtitle && <p className="text-ink-dim mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Section({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="card p-6 mb-6">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, tone = 'ink' }: { label: string; value: React.ReactNode; tone?: 'ink' | 'bull' | 'bear' | 'brand' }) {
  return (
    <div className="card p-5">
      <div className="text-ink-mute text-xs uppercase tracking-wide">{label}</div>
      <div className={clsx('text-2xl font-semibold mt-1', toneClass(tone))}>{value}</div>
    </div>
  );
}

function toneClass(t: string) {
  return t === 'bull' ? 'text-bull' : t === 'bear' ? 'text-bear' : t === 'brand' ? 'text-brand' : 'text-ink';
}

export function Empty({ title, hint, cta }: { title: string; hint?: string; cta?: { href: string; label: string } }) {
  return (
    <div className="card p-12 text-center">
      <div className="text-ink font-medium">{title}</div>
      {hint && <div className="text-ink-dim text-sm mt-1">{hint}</div>}
      {cta && <Link href={cta.href} className="btn-primary mt-6 inline-flex">{cta.label}</Link>}
    </div>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="text-xs text-ink-mute mb-4 flex gap-1">
      {items.map((c, i) => (
        <span key={i}>
          {c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
          {i < items.length - 1 && <span className="px-1">/</span>}
        </span>
      ))}
    </nav>
  );
}

export function Tabs({ tabs, active }: { tabs: { href: string; label: string }[]; active: string }) {
  return (
    <div className="flex gap-1 border-b border-bg-line mb-6">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href}
          className={clsx('px-4 py-2 text-sm border-b-2', active === t.href ? 'border-brand text-ink' : 'border-transparent text-ink-mute hover:text-ink')}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}

export function DataTable<T>({ rows, cols, empty }: { rows: T[]; cols: { key: string; label: string; render: (r: T) => React.ReactNode }[]; empty?: string }) {
  if (rows.length === 0) return <Empty title={empty ?? 'No records'} />;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-ink-mute border-b border-bg-line">
          <tr>{cols.map((c) => <th key={c.key} className="text-left px-4 py-3 font-medium">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-bg-line/40 hover:bg-bg-soft/50">
              {cols.map((c) => <td key={c.key} className="px-4 py-3">{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Badge({ children, tone = 'ink' }: { children: React.ReactNode; tone?: 'ink' | 'bull' | 'bear' | 'brand' | 'warn' }) {
  const map: Record<string, string> = {
    ink: 'border-bg-line text-ink-dim',
    bull: 'border-bull/30 text-bull',
    bear: 'border-bear/30 text-bear',
    brand: 'border-brand/30 text-brand',
    warn: 'border-yellow-500/30 text-yellow-400',
  };
  return <span className={clsx('inline-flex items-center rounded-full bg-bg-card px-2.5 py-0.5 text-xs border', map[tone])}>{children}</span>;
}
