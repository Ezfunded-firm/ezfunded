'use client';

import { useState } from 'react';
import { Crumbs, PageHeader, Section } from '@/components/PageKit';

export default function PayoutRequest() {
  const [amt, setAmt] = useState('4000');
  const n = Number(amt) || 0;
  const tds = Math.round(n * 0.10);
  const net = n - tds;
  return (
    <div className="p-8 max-w-2xl">
      <Crumbs items={[{ label: 'Funded', href: '/app/funded' }, { label: 'Request payout' }]} />
      <PageHeader title="Request payout" subtitle="Cap: ₹15,000 · TDS 10% u/s 194J" />
      <Section>
        <label className="text-sm text-ink-dim">Amount (INR)</label>
        <input className="input mt-1 font-mono text-xl" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))} />
        <div className="grid grid-cols-3 gap-3 mt-6 text-sm">
          <Box k="Gross" v={`₹${n.toLocaleString('en-IN')}`} />
          <Box k="TDS (10%)" v={`-₹${tds.toLocaleString('en-IN')}`} />
          <Box k="Net to bank" v={`₹${net.toLocaleString('en-IN')}`} accent />
        </div>
        <div className="text-xs text-ink-mute mt-4">Bank: HDFC ····3211 (verified via penny-drop)</div>
        <button className="btn-primary mt-6">Submit request</button>
      </Section>
    </div>
  );
}

function Box({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className={`rounded p-3 ${accent ? 'bg-brand/10 border border-brand/30' : 'bg-bg-soft'}`}>
      <div className="text-ink-mute text-xs">{k}</div>
      <div className={`font-mono mt-1 ${accent ? 'text-brand text-lg' : ''}`}>{v}</div>
    </div>
  );
}
