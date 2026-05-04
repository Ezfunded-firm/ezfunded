'use client';

import { useState } from 'react';
import { useAdminApi } from '@/lib/swr';
import { api, A } from '@/lib/api';
import { PageHeader } from '@/components/AdminShell';

type Inst = {
  token: string; symbol: string; name?: string; exchange: string; segment: string; instrumentType: string;
  lotSize: number; tickSize: number; whitelisted: boolean;
};

type SyncMeta = {
  syncing: boolean;
  lastSync: null | {
    lastRunAt: string; fetched?: number; unique?: number; inserted?: number;
    updated?: number; skipped?: number; whitelisted?: number; durationMs?: number;
  };
};

export default function InstrumentsPage() {
  const [q, setQ] = useState('');
  const [exch, setExch] = useState('');
  const [wlOnly, setWlOnly] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const url = `${A.instruments}?limit=50${q ? `&q=${encodeURIComponent(q)}` : ''}${exch ? `&exchange=${exch}` : ''}${wlOnly ? `&whitelisted=true` : ''}`;
  const { data, loading, reload } = useAdminApi<{ rows: Inst[]; total: number }>(url, [q, exch, wlOnly]);
  const { data: status, reload: reloadStatus } = useAdminApi<SyncMeta>(A.stockMasterStatus);

  async function toggle(token: string, current: boolean) {
    await api.patch(A.instrumentWhitelist(token), { whitelisted: !current });
    reload();
  }

  async function runSync() {
    if (!confirm('Pull the full Angel SmartAPI scrip master (~150k rows)? Takes ~30-60s.')) return;
    setBusy('sync'); setMsg(null);
    try {
      const r = await api.post<{ fetched: number; inserted: number; updated: number; skipped: number; durationMs: number }>(A.stockMasterSync, {});
      setMsg(`Synced · fetched ${r.fetched.toLocaleString()} · inserted ${r.inserted} · updated ${r.updated} · skipped ${r.skipped} · ${(r.durationMs / 1000).toFixed(1)}s`);
      reload(); reloadStatus();
    } catch (e: any) {
      setMsg(`Sync failed: ${e?.message ?? e}`);
    } finally { setBusy(null); }
  }

  async function seedIndices() {
    setBusy('indices'); setMsg(null);
    try { await api.post(A.stockMasterSeedIndices, {}); setMsg('Index pseudo-instruments seeded.'); reload(); reloadStatus(); }
    catch (e: any) { setMsg(`Failed: ${e?.message ?? e}`); }
    finally { setBusy(null); }
  }

  async function applyWhitelist() {
    setBusy('whitelist'); setMsg(null);
    try {
      const r = await api.post<{ matched: number }>(A.stockMasterApplyWhitelist, {});
      setMsg(`Whitelisted ${r.matched} default instruments.`);
      reload();
    } catch (e: any) { setMsg(`Failed: ${e?.message ?? e}`); }
    finally { setBusy(null); }
  }

  const last = status?.lastSync;
  const subtitle = data
    ? `${data.total.toLocaleString()} instruments in master.`
    : 'Symbol master from Angel SmartAPI.';

  return (
    <>
      <PageHeader title="Instrument master" subtitle={subtitle} />
      <div className="px-8 space-y-4">
        <div className="card p-4 grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-ink-mute mb-1">Last sync</div>
            <div className="text-sm">
              {status?.syncing ? <span className="text-warn">Sync in progress…</span>
                : last ? new Date(last.lastRunAt).toLocaleString()
                : 'Never'}
            </div>
            {last && (
              <div className="text-[11px] font-mono text-ink-mute mt-1">
                fetched {last.fetched?.toLocaleString() ?? '—'} · ins {last.inserted ?? '—'} · upd {last.updated ?? '—'} · skip {last.skipped ?? '—'} · wl {last.whitelisted ?? '—'} · {last.durationMs ? `${(last.durationMs / 1000).toFixed(1)}s` : '—'}
              </div>
            )}
          </div>
          <div className="md:col-span-2 flex gap-2 flex-wrap items-start justify-end">
            <button onClick={runSync} disabled={busy != null || status?.syncing} className="btn-primary">
              {busy === 'sync' ? 'Syncing…' : 'Sync from SmartAPI'}
            </button>
            <button onClick={seedIndices} disabled={busy != null} className="btn-ghost">
              {busy === 'indices' ? '…' : 'Seed indices'}
            </button>
            <button onClick={applyWhitelist} disabled={busy != null} className="btn-ghost">
              {busy === 'whitelist' ? '…' : 'Apply default whitelist'}
            </button>
          </div>
          {msg && <div className="md:col-span-3 text-xs text-ink-dim">{msg}</div>}
        </div>

        <div className="card p-4 flex gap-3 flex-wrap items-center">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by symbol / name / token…" className="input flex-1 min-w-64" />
          <select value={exch} onChange={(e) => setExch(e.target.value)} className="input">
            <option value="">All exchanges</option>
            <option value="NSE">NSE</option><option value="BSE">BSE</option><option value="NFO">NFO</option><option value="MCX">MCX</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={wlOnly} onChange={(e) => setWlOnly(e.target.checked)} />
            Whitelisted only
          </label>
          <button onClick={reload} className="btn-ghost">Refresh</button>
        </div>

        {loading ? <div className="text-ink-mute text-sm">Loading…</div>
          : !data?.rows.length ? <div className="card p-12 text-center text-ink-mute text-sm">No instruments match.</div>
          : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg-soft text-[10px] uppercase tracking-wider text-ink-mute">
                  <tr>
                    {['Symbol', 'Name', 'Token', 'Exch', 'Seg', 'Type', 'Lot', 'Tick', 'Whitelisted', ''].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => (
                    <tr key={r.token} className="border-t border-bg-line">
                      <td className="px-3 py-2 font-medium">{r.symbol}</td>
                      <td className="px-3 py-2 text-xs text-ink-dim">{r.name ?? '—'}</td>
                      <td className="px-3 py-2 font-mono text-xs">{r.token}</td>
                      <td className="px-3 py-2">{r.exchange}</td>
                      <td className="px-3 py-2">{r.segment}</td>
                      <td className="px-3 py-2">{r.instrumentType}</td>
                      <td className="px-3 py-2">{r.lotSize}</td>
                      <td className="px-3 py-2">₹{r.tickSize}</td>
                      <td className="px-3 py-2">
                        {r.whitelisted
                          ? <span className="px-2 py-0.5 rounded text-[10px] bg-bull/10 text-bull">YES</span>
                          : <span className="px-2 py-0.5 rounded text-[10px] bg-bg-soft text-ink-mute">NO</span>}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => toggle(r.token, r.whitelisted)} className="text-xs text-brand hover:underline">
                          {r.whitelisted ? 'Remove' : 'Whitelist'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </>
  );
}
