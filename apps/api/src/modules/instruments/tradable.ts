// Port of capitalcurv-backend trading.controller.ts:118-141 instrument filtration logic.
//
// Angel One scrip master returns inconsistent `instrumenttype` values: empty for cash
// equities, "AMXIDX" for spot indices, "FUTIDX/OPTIDX" for index derivatives, and
// "FUTSTK/OPTSTK" for stock derivatives. EzFunded permits cash equity + spot indices +
// index F&O only — stock F&O is blocked because exposure can't be hedged within a
// challenge account size.

const INDEX_ROOTS = new Set([
  'NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY',
  'SENSEX', 'BANKEX', 'INDIAVIX',
]);

export type InstrumentLike = {
  symbol: string;
  exchange: string;        // NSE / BSE / NFO / BFO / MCX / CDS
  instrumentType: string;  // possibly empty string from scrip master
};

export type Tradability =
  | { tradable: true; classification: 'EQUITY' | 'INDEX_SPOT' | 'INDEX_FUT' | 'INDEX_OPT' }
  | { tradable: false; reason: string };

/** Returns whether the instrument is allowed for trader-facing operations. */
export function tradability(i: InstrumentLike): Tradability {
  const type = (i.instrumentType ?? '').toUpperCase();
  const exch = (i.exchange ?? '').toUpperCase();
  const sym = (i.symbol ?? '').toUpperCase();

  // Spot equity (NSE / BSE) — empty instrumentType OR "EQ"
  if ((exch === 'NSE' || exch === 'BSE') && (type === '' || type === 'EQ')) {
    return { tradable: true, classification: 'EQUITY' };
  }

  // Spot indices on NSE/BSE — Angel One uses AMXIDX, our seeder uses INDEX
  if ((exch === 'NSE' || exch === 'BSE') && (type === 'AMXIDX' || type === 'INDEX')) {
    return { tradable: true, classification: 'INDEX_SPOT' };
  }

  // Derivatives — only allow if the underlying root is an index
  if (exch === 'NFO' || exch === 'BFO') {
    const root = extractIndexRoot(sym);
    if (!root) return { tradable: false, reason: 'stock F&O is not allowed (index F&O only)' };
    if (type === 'FUTIDX') return { tradable: true, classification: 'INDEX_FUT' };
    if (type === 'OPTIDX') return { tradable: true, classification: 'INDEX_OPT' };
    if (type === 'FUTSTK' || type === 'OPTSTK') return { tradable: false, reason: 'stock F&O is not allowed' };
    // Empty type but index root → infer
    if (type === '') return { tradable: true, classification: sym.endsWith('FUT') ? 'INDEX_FUT' : 'INDEX_OPT' };
    return { tradable: false, reason: `unrecognised instrumentType ${type}` };
  }

  return { tradable: false, reason: `${exch} is not enabled for trading` };
}

/** Returns the index root if the symbol starts with a known index, else null. */
export function extractIndexRoot(symbol: string): string | null {
  const s = (symbol ?? '').toUpperCase();
  for (const root of INDEX_ROOTS) {
    if (s.startsWith(root)) return root;
  }
  return null;
}

/**
 * Search-result ranking. Lower number = higher priority. Used to order
 * /instruments?q= results so traders see equities and indices first, F&O last.
 * Mirrors capitalcurv enrichInstrumentType prioritisation.
 */
export function searchPriority(i: InstrumentLike): number {
  const t = tradability(i);
  if (!t.tradable) return 99; // sink to bottom; usually filtered out before display
  switch (t.classification) {
    case 'EQUITY':     return 4;
    case 'INDEX_SPOT': return 1;
    case 'INDEX_FUT':  return 30;
    case 'INDEX_OPT':  return 40;
  }
}
