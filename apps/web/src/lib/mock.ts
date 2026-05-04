export const POSITIONS = [
  { id: 'p1', symbol: 'RELIANCE', side: 'BUY', qty: 1, avg: 2948.2, ltp: 2953.4, pnl: 5.2, sl: 2930 },
];

export const CLOSED_POSITIONS = [
  { id: 'c1', symbol: 'TCS', side: 'BUY', qty: 1, entry: 4250, exit: 4276, pnl: 26, closedAt: '2026-05-04 11:18' },
  { id: 'c2', symbol: 'NIFTY 24800 CE', side: 'SELL', qty: 50, entry: 142, exit: 128, pnl: 700, closedAt: '2026-05-04 10:42' },
];

export const ORDERS = [
  { id: 'o1', symbol: 'HDFCBANK', side: 'BUY', type: 'LIMIT', qty: 1, price: 1502.5, status: 'WORKING', placedAt: '2026-05-04 11:30' },
];

export const TRADES = [
  { id: 't1', symbol: 'RELIANCE', side: 'BUY', qty: 1, entry: 2948.2, exit: 2953.4, pnl: 5.2, slip: 0.02, at: '2026-05-04 11:18' },
  { id: 't2', symbol: 'TCS', side: 'BUY', qty: 1, entry: 4250, exit: 4276, pnl: 26, slip: 0.01, at: '2026-05-04 10:55' },
];

export const PAYOUTS = [
  { id: 'pa1', amount: 4200, tds: 420, net: 3780, status: 'PAID', requestedAt: '2026-04-22', paidAt: '2026-04-23' },
  { id: 'pa2', amount: 3800, tds: 380, net: 3420, status: 'PAID', requestedAt: '2026-04-08', paidAt: '2026-04-09' },
];

export const PURCHASES = [
  { id: 'pu1', plan: 'Pro', amount: 6999, gst: 1067, at: '2026-04-01', status: 'PAID', invoice: 'INV-001124' },
];

export const NOTIFICATIONS = [
  { id: 'n1', kind: 'trade', title: 'Stop-loss triggered on RELIANCE', at: '2026-05-04 11:42', read: false },
  { id: 'n2', kind: 'payout', title: 'Payout ₹3,780 credited', at: '2026-04-23 14:10', read: true },
  { id: 'n3', kind: 'security', title: 'Login from new device — Mumbai', at: '2026-05-03 21:14', read: true },
];
