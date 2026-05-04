'use client';

// Shared Socket.IO singleton + per-token subscription cache.
// Components use `useLiveTick(token)` to get the latest tick for one symbol;
// behind the scenes we keep one socket open for the whole app and reference-count
// subscriptions so multiple components can share a stream without duplicating it.

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export type Tick = { token: string; ltp: number; ts: number; volume?: number };

const WS = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

let socket: Socket | null = null;
const cache = new Map<string, Tick>();
const subscribers = new Map<string, Set<(t: Tick) => void>>();
const tokenRefCount = new Map<string, number>();

function ensureSocket(): Socket {
  if (socket) return socket;
  socket = io(`${WS}/ticks`, { transports: ['websocket'], withCredentials: true });
  socket.on('tick', (t: Tick) => {
    cache.set(t.token, t);
    const subs = subscribers.get(t.token);
    if (subs) subs.forEach((fn) => { try { fn(t); } catch { /* ignore */ } });
  });
  socket.on('connect', () => {
    // Re-issue all known tokens on reconnect
    const tokens = Array.from(tokenRefCount.keys()).filter((t) => (tokenRefCount.get(t) ?? 0) > 0);
    if (tokens.length) socket!.emit('subscribe', { tokens });
  });
  return socket;
}

function subscribeToken(token: string, fn: (t: Tick) => void) {
  const s = ensureSocket();
  let set = subscribers.get(token);
  if (!set) { set = new Set(); subscribers.set(token, set); }
  set.add(fn);
  const prev = tokenRefCount.get(token) ?? 0;
  tokenRefCount.set(token, prev + 1);
  if (prev === 0) {
    if (s.connected) s.emit('subscribe', { tokens: [token] });
    // else: handled by 'connect' replay
  }
  // Replay cached value immediately so the UI doesn't flash blank
  const cached = cache.get(token);
  if (cached) queueMicrotask(() => fn(cached));
}

function unsubscribeToken(token: string, fn: (t: Tick) => void) {
  const set = subscribers.get(token);
  if (set) {
    set.delete(fn);
    if (set.size === 0) subscribers.delete(token);
  }
  const next = (tokenRefCount.get(token) ?? 1) - 1;
  if (next <= 0) tokenRefCount.delete(token);
  else tokenRefCount.set(token, next);
}

export function useLiveTick(token: string | null | undefined): Tick | null {
  const [tick, setTick] = useState<Tick | null>(token ? cache.get(token) ?? null : null);
  useEffect(() => {
    if (!token) { setTick(null); return; }
    setTick(cache.get(token) ?? null);
    const fn = (t: Tick) => setTick(t);
    subscribeToken(token, fn);
    return () => unsubscribeToken(token, fn);
  }, [token]);
  return tick;
}

export function useLiveTicks(tokens: string[]): Record<string, Tick> {
  const [ticks, setTicks] = useState<Record<string, Tick>>(() => {
    const init: Record<string, Tick> = {};
    for (const t of tokens) { const c = cache.get(t); if (c) init[t] = c; }
    return init;
  });
  const key = tokens.join(',');
  useEffect(() => {
    if (tokens.length === 0) { setTicks({}); return; }
    const init: Record<string, Tick> = {};
    for (const t of tokens) { const c = cache.get(t); if (c) init[t] = c; }
    setTicks(init);
    const fns: Array<{ token: string; fn: (t: Tick) => void }> = [];
    for (const tok of tokens) {
      const fn = (t: Tick) => setTicks((p) => ({ ...p, [tok]: t }));
      subscribeToken(tok, fn);
      fns.push({ token: tok, fn });
    }
    return () => fns.forEach(({ token, fn }) => unsubscribeToken(token, fn));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ticks;
}
