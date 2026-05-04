'use client';

import { useRouter } from 'next/navigation';
import { IndicesTopBar } from '@/components/IndicesTopBar';
import { WatchlistPanel } from '@/components/WatchlistPanel';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <IndicesTopBar />
      <div className="flex-1 flex min-h-0">
        <aside className="hidden md:flex w-[280px] shrink-0 border-r border-bg-line bg-bg-soft/40 p-2">
          <WatchlistPanel
            className="w-full h-full"
            onSelectInstrument={(i) => router.push(`/app/trade?token=${encodeURIComponent(i.token)}`)}
          />
        </aside>
        <main className="flex-1 min-w-0 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
