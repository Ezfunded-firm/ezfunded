import { gql } from '@apollo/client';

export const INSTRUMENT_FRAGMENT = gql`
  fragment InstrumentFields on Instrument {
    token
    symbol
    name
    exchange
    segment
    instrumentType
    lotSize
    tickSize
  }
`;

export const WATCHLISTS_QUERY = gql`
  ${INSTRUMENT_FRAGMENT}
  query Watchlists {
    watchlists {
      id
      name
      sortOrder
      items {
        id
        instrumentToken
        sortOrder
        instrument { ...InstrumentFields }
      }
    }
  }
`;

export const SEARCH_INSTRUMENTS_QUERY = gql`
  ${INSTRUMENT_FRAGMENT}
  query SearchInstruments($q: String, $limit: Int = 15) {
    instruments(q: $q, limit: $limit) {
      total
      rows { ...InstrumentFields }
    }
  }
`;

export const INDICES_QUERY = gql`
  query Indices {
    indices {
      token
      symbol
      exchange
      name
    }
  }
`;

export const CREATE_WATCHLIST = gql`
  mutation CreateWatchlist($input: CreateWatchlistInput!) {
    createWatchlist(input: $input) { id name sortOrder }
  }
`;

export const RENAME_WATCHLIST = gql`
  mutation RenameWatchlist($input: RenameWatchlistInput!) {
    renameWatchlist(input: $input) { id name }
  }
`;

export const DELETE_WATCHLIST = gql`
  mutation DeleteWatchlist($id: String!) {
    deleteWatchlist(id: $id)
  }
`;

export const ADD_WATCHLIST_ITEM = gql`
  mutation AddWatchlistItem($input: AddWatchlistItemInput!) {
    addWatchlistItem(input: $input) { id instrumentToken }
  }
`;

export const REMOVE_WATCHLIST_ITEM = gql`
  mutation RemoveWatchlistItem($input: RemoveWatchlistItemInput!) {
    removeWatchlistItem(input: $input)
  }
`;
