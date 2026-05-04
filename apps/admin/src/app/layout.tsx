import '../styles/globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'EzFunded Admin', description: 'Internal admin console' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
