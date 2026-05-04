// Server-side fetcher used by RSC pages. Uses fetch directly because
// next.config rewrite is for client only.
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function serverGet<T = any>(path: string, opts: { revalidate?: number } = {}): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: opts.revalidate ?? 0 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
