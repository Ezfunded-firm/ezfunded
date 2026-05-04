'use client';

import { ThemeProvider } from 'next-themes';
import { ApolloNextAppProvider, makeClient } from '@/lib/graphql/client';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ApolloNextAppProvider makeClient={makeClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </ApolloNextAppProvider>
  );
}
