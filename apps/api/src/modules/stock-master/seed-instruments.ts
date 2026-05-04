// Curated baseline of instruments that should always be available on day 1, even if the
// SmartAPI scrip master sync hasn't run yet. After every successful scrip-master sync,
// the symbols in DEFAULT_WHITELIST_SYMBOLS are flipped to `whitelisted=true` so the
// trader-facing instrument search has a sensible default universe.
//
// Token references (Angel SmartAPI):
//   NIFTY 50            99926000  (exch_seg NSE, segment "NSE", instrumenttype "AMXIDX")
//   NIFTY BANK          99926009
//   NIFTY FIN SERVICE   99926037
//   NIFTY MID SELECT    99926074
//   INDIA VIX           99926017
//
// These index tokens are stable and published by Angel One; we seed them as pseudo
// `INDEX` instruments (lot 1, tick 0.05) so that watchlists, the live ticker, and
// the dashboard can resolve them without waiting for the 150k-row scrip master pull.

export type IndexSeed = {
  token: string;
  symbol: string;
  name: string;
  exchange: string;   // human-readable, e.g. "NSE"
  segment: string;    // SmartAPI exch_seg, e.g. "NSE"
  instrumentType: string;
  lotSize: number;
  tickSize: number;
};

export const INDEX_SEEDS: IndexSeed[] = [
  { token: '99926000', symbol: 'NIFTY',       name: 'NIFTY 50',           exchange: 'NSE', segment: 'NSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99926009', symbol: 'BANKNIFTY',   name: 'NIFTY BANK',         exchange: 'NSE', segment: 'NSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99926037', symbol: 'FINNIFTY',    name: 'NIFTY FIN SERVICE',  exchange: 'NSE', segment: 'NSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99926074', symbol: 'MIDCPNIFTY',  name: 'NIFTY MID SELECT',   exchange: 'NSE', segment: 'NSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99926017', symbol: 'INDIAVIX',    name: 'INDIA VIX',          exchange: 'NSE', segment: 'NSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99919000', symbol: 'SENSEX',      name: 'BSE SENSEX',         exchange: 'BSE', segment: 'BSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
  { token: '99919012', symbol: 'BANKEX',      name: 'BSE BANKEX',         exchange: 'BSE', segment: 'BSE', instrumentType: 'INDEX', lotSize: 1, tickSize: 0.05 },
];

// Highly liquid NSE F&O underlyings — auto-whitelisted post-sync. Admin can extend or trim
// from /admin/instruments. Whitelisting controls visibility in trader-facing search; it does
// NOT affect the backing scrip master rows.
export const DEFAULT_WHITELIST_SYMBOLS: string[] = [
  // Index spots (also seeded above — whitelisting them surfaces them in /instruments)
  'NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'INDIAVIX', 'SENSEX', 'BANKEX',

  // NIFTY 50 constituents + key F&O names
  'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'HINDUNILVR', 'BAJFINANCE',
  'AXISBANK', 'KOTAKBANK', 'SBIN', 'BHARTIARTL', 'ITC', 'ASIANPAINT', 'MARUTI',
  'TITAN', 'ULTRACEMCO', 'LT', 'WIPRO', 'NESTLEIND', 'HCLTECH', 'ADANIENT',
  'ADANIPORTS', 'TATAMOTORS', 'M&M', 'POWERGRID', 'NTPC', 'ONGC', 'COALINDIA',
  'JSWSTEEL', 'TATASTEEL', 'HINDALCO', 'GRASIM', 'DIVISLAB', 'SUNPHARMA', 'DRREDDY',
  'CIPLA', 'APOLLOHOSP', 'BAJAJFINSV', 'EICHERMOT', 'BRITANNIA', 'HDFCLIFE',
  'SBILIFE', 'ICICIPRULI', 'IOC', 'BPCL', 'INDUSINDBK', 'TECHM', 'LTIM',
  'PIDILITIND', 'HEROMOTOCO',

  // Other actively-traded F&O names
  'BAJAJ-AUTO', 'TRENT', 'DMART', 'ZOMATO', 'IRCTC', 'IRFC', 'PFC', 'RECLTD',
  'DLF', 'GODREJCP', 'DABUR', 'MARICO', 'COLPAL', 'BERGEPAINT', 'SHREECEM',
  'AMBUJACEM', 'ACC', 'TATACONSUM', 'UPL', 'SBICARD', 'CHOLAFIN', 'MUTHOOTFIN',
  'BANKBARODA', 'PNB', 'CANBK', 'IDFCFIRSTB', 'AUBANK', 'FEDERALBNK',
  'MOTHERSON', 'TVSMOTOR', 'ASHOKLEY', 'BOSCHLTD', 'BALKRISIND',
  'TATAPOWER', 'ADANIGREEN', 'JINDALSTEL', 'VEDL', 'SAIL', 'NMDC',
  'GAIL', 'PETRONET', 'HINDPETRO', 'IGL', 'GUJGASLTD',
  'HAVELLS', 'VOLTAS', 'CROMPTON', 'POLYCAB', 'SIEMENS', 'ABB', 'CUMMINSIND',
  'NAUKRI', 'PERSISTENT', 'COFORGE', 'MPHASIS', 'MINDTREE',
  'LUPIN', 'AUROPHARMA', 'TORNTPHARM', 'BIOCON', 'GLENMARK', 'ALKEM',
  'INDIGO', 'INTERGLOBE', 'CONCOR',
  'PAGEIND', 'PIIND', 'DEEPAKNTR', 'NAVINFLUOR',
];
