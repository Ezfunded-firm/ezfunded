'use client';

import { HttpLink } from '@apollo/client';
import {
  ApolloClient,
  InMemoryCache,
  ApolloNextAppProvider,
} from '@apollo/experimental-nextjs-app-support';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function makeClient() {
  const httpLink = new HttpLink({
    uri: `${API}/graphql`,
    credentials: 'include',
    fetchOptions: { cache: 'no-store' },
  });

  return new ApolloClient({
    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            // Concatenate paginated rows when fetching more
            instruments: { merge(_, incoming) { return incoming; } },
          },
        },
      },
    }),
    link: httpLink,
  });
}

export { ApolloNextAppProvider, makeClient };
