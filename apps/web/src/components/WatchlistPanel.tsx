'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Plus, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLiveTicks, type Tick } from '@/lib/live-ticks';
import {
  ADD_WATCHLIST_ITEM, CREATE_WATCHLIST, DELETE_WATCHLIST, REMOVE_WATCHLIST_ITEM,
  RENAME_WATCHLIST, SEARCH_INSTRUMENTS_QUERY, WATCHLISTS_QUERY,
} from '@/lib/graphql/operations';
import { cn } from '@/lib/cn';

type Instrument = {
  token: string; symbol: string; name?: string; exchange: string; segment: string;
  instrumentType: string; lotSize: number; tickSize: number;
};
type WatchItem = { id: string; instrumentToken: string; sortOrder: number; instrument: Instrument };
type Watchlist = { id: string; name: string; sortOrder: number; items: WatchItem[] };

type Props = {
  className?: string;
  onSelectInstrument?: (i: Instrument) => void;
};

export function WatchlistPanel({ className, onSelectInstrument }: Props) {
  const { data, loading, refetch } = useQuery<{ watchlists: Watchlist[] }>(WATCHLISTS_QUERY, { fetchPolicy: 'cache-and-network' });
  const lists = data?.watchlists;
  const [activeId, setActiveId] = useState<string | null>(null);

  const [createWatchlist] = useMutation(CREATE_WATCHLIST);
  const [renameWatchlist] = useMutation(RENAME_WATCHLIST);
  const [deleteWatchlist] = useMutation(DELETE_WATCHLIST);
  const [addItem] = useMutation(ADD_WATCHLIST_ITEM);
  const [removeItem] = useMutation(REMOVE_WATCHLIST_ITEM);

  useEffect(() => {
    if (lists && lists.length && !activeId) setActiveId(lists[0].id);
    if (lists && activeId && !lists.find((w) => w.id === activeId)) setActiveId(lists[0]?.id ?? null);
  }, [lists, activeId]);

  const active = lists?.find((w) => w.id === activeId);
  const tokens = active?.items.map((i) => i.instrumentToken) ?? [];
  const ticks = useLiveTicks(tokens);

  async function onCreateList() {
    const name = prompt('Watchlist name?');
    if (!name?.trim()) return;
    const res = await createWatchlist({ variables: { input: { name: name.trim() } } });
    setActiveId(res.data?.createWatchlist?.id ?? null);
    await refetch();
  }
  async function onRenameList(w: Watchlist) {
    const name = prompt('Rename watchlist', w.name);
    if (!name?.trim() || name === w.name) return;
    await renameWatchlist({ variables: { input: { id: w.id, name: name.trim() } } });
    await refetch();
  }
  async function onDeleteList(w: Watchlist) {
    if (!confirm(`Delete watchlist "${w.name}"? This can't be undone.`)) return;
    await deleteWatchlist({ variables: { id: w.id } });
    await refetch();
  }
  async function onAddInstrument(token: string) {
    if (!activeId) return;
    try {
      await addItem({ variables: { input: { watchlistId: activeId, instrumentToken: token } } });
      await refetch();
    } catch (e: any) {
      alert(e?.message ?? 'Could not add to watchlist');
    }
  }
  async function onRemoveItem(itemId: string) {
    if (!activeId) return;
    await removeItem({ variables: { input: { watchlistId: activeId, itemId } } });
    await refetch();
  }

  return (
    <aside className={cn('flex flex-col bg-bg-soft border border-bg-line rounded-lg overflow-hidden', className)}>
      {/* Tab strip */}
      <div className="flex items-center border-b border-bg-line bg-bg-card/40">
        <div className="flex flex-1 overflow-x-auto no-scrollbar">
          {(lists ?? []).map((w) => (
            <button
              key={w.id}
              onClick={() => setActiveId(w.id)}
              onDoubleClick={() => onRenameList(w)}
              title="Double-click to rename"
              className={cn(
                'px-3 py-2 text-xs font-medium border-r border-bg-line whitespace-nowrap transition-colors',
                activeId === w.id ? 'bg-bg-card text-ink' : 'text-ink-mute hover:text-ink hover:bg-bg-card/60',
              )}
            >
              {w.name}
              <span className="ml-1 text-[10px] text-ink-mute">{w.items.length}</span>
            </button>
          ))}
        </div>
        <Button onClick={onCreateList} variant="ghost" size="icon" className="h-8 w-8 rounded-none" title="New watchlist">
          <Plus className="h-3.5 w-3.5" />
        </Button>
        {active && lists && lists.length > 1 && (
          <Button onClick={() => onDeleteList(active)} variant="ghost" size="icon" className="h-8 w-8 rounded-none text-ink-mute hover:text-bear" title="Delete this watchlist">
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Symbol search */}
      <SymbolSearch onPick={onAddInstrument} />

      {/* Items */}
      <div className="flex-1 overflow-y-auto">
        {loading && !lists && <div className="p-4 text-xs text-ink-mute">Loading…</div>}
        {!loading && active && active.items.length === 0 && (
          <div className="p-6 text-xs text-ink-mute text-center">Empty list — search above to add symbols.</div>
        )}
        {active?.items.map((it) => (
          <WatchRow key={it.id} item={it} tick={ticks[it.instrumentToken]}
            onClick={() => onSelectInstrument?.(it.instrument)}
            onRemove={() => onRemoveItem(it.id)} />
        ))}
      </div>
    </aside>
  );
}

function WatchRow({ item, tick, onClick, onRemove }: { item: WatchItem; tick?: Tick; onClick?: () => void; onRemove: () => void }) {
  const openRef = useRef<number | null>(null);
  useEffect(() => { if (tick && openRef.current == null) openRef.current = tick.ltp; }, [tick]);
  const ltp = tick?.ltp;
  const open = openRef.current;
  const chgPct = ltp != null && open != null && open !== 0 ? ((ltp - open) / open) * 100 : null;
  const up = chgPct == null ? null : chgPct >= 0;

  return (
    <div className="group flex items-center justify-between px-3 py-2 border-b border-bg-line/40 hover:bg-bg-card/60 cursor-pointer"
         onClick={onClick}>
      <div className="min-w-0">
        <div className="text-sm font-medium truncate">{item.instrument.symbol}</div>
        <div className="text-[10px] text-ink-mute truncate">
          {item.instrument.exchange} · {item.instrument.instrumentType}
          {item.instrument.lotSize > 1 ? ` · lot ${item.instrument.lotSize}` : ''}
        </div>
      </div>
      <div className="text-right ml-2">
        <div className={cn('text-sm font-mono', up == null ? 'text-ink-mute' : up ? 'text-bull' : 'text-bear')}>
          {ltp != null ? ltp.toFixed(2) : '—'}
        </div>
        {chgPct != null && (
          <div className={cn('text-[10px] font-mono', up ? 'text-bull' : 'text-bear')}>
            {up ? '+' : ''}{chgPct.toFixed(2)}%
          </div>
        )}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        title="Remove from watchlist"
        className="ml-2 text-ink-mute hover:text-bear opacity-0 group-hover:opacity-100 px-1"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

function SymbolSearch({ onPick }: { onPick: (token: string) => void }) {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 200);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const { data, loading } = useQuery<{ instruments: { rows: Instrument[]; total: number } }>(
    SEARCH_INSTRUMENTS_QUERY,
    {
      variables: { q: debounced, limit: 15 },
      skip: debounced.length < 1,
    },
  );

  const rows = useMemo(() => data?.instruments.rows ?? [], [data]);

  function pick(token: string) {
    onPick(token);
    setQ(''); setDebounced(''); setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative border-b border-bg-line">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search any stock or symbol…"
          className="border-0 bg-transparent rounded-none h-9 pl-8 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      {open && debounced.length >= 1 && (
        <div className="absolute left-0 right-0 top-full bg-popover border-x border-b border-bg-line max-h-72 overflow-y-auto z-20 shadow-lg">
          {loading && <div className="px-3 py-2 text-xs text-ink-mute">Searching…</div>}
          {!loading && rows.length === 0 && (
            <div className="px-3 py-2 text-xs text-ink-mute">No matches. Admin may need to whitelist this symbol.</div>
          )}
          {rows.map((r) => (
            <button
              key={r.token}
              onClick={() => pick(r.token)}
              className="w-full text-left px-3 py-2 hover:bg-bg-soft border-b border-bg-line/40"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{r.symbol}</div>
                  <div className="text-[10px] text-ink-mute truncate max-w-[200px]">{r.name ?? r.instrumentType}</div>
                </div>
                <div className="text-[10px] text-ink-mute font-mono">{r.exchange}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
