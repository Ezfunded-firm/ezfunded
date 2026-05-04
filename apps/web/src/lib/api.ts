// Universal API client for EzFunded backend.
// All requests use httpOnly cookies; never read tokens client-side.

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export class ApiError extends Error {
  constructor(public status: number, public body: any) {
    super(body?.message ?? `HTTP ${status}`);
  }
}

async function req<T>(method: string, path: string, body?: any): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  if (res.status === 204) return undefined as unknown as T;
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

function safeJson(s: string) { try { return JSON.parse(s); } catch { return s; } }

export const api = {
  get: <T = any>(p: string) => req<T>('GET', p),
  post: <T = any>(p: string, b?: any) => req<T>('POST', p, b),
  patch: <T = any>(p: string, b?: any) => req<T>('PATCH', p, b),
  del: <T = any>(p: string) => req<T>('DELETE', p),
};

export const ENDPOINTS = {
  // auth
  me: () => '/auth/me',
  logout: () => '/auth/logout',
  // user
  profile: () => '/me',
  // kyc
  kyc: () => '/kyc',
  kycPan: () => '/kyc/pan',
  kycAadhaar: () => '/kyc/aadhaar',
  kycBank: () => '/kyc/bank',
  kycSubmit: () => '/kyc/submit',
  // plans
  plans: () => '/plans',
  // coupons
  validateCoupon: () => '/coupons/validate',
  // purchases
  purchase: () => '/purchases',
  verifyPurchase: () => '/purchases/verify',
  purchases: () => '/purchases',
  // accounts
  accounts: () => '/accounts',
  account: (id: string) => `/accounts/${id}`,
  // orders / positions / trades
  orders: () => '/orders',
  cancelOrder: (id: string) => `/orders/${id}`,
  positions: () => '/positions',
  trades: () => '/trades',
  // instruments / watchlists
  instruments: (q = '') => `/instruments?q=${encodeURIComponent(q)}`,
  watchlists: () => '/watchlists',
  // notifications
  notifications: (unread = false) => `/notifications${unread ? '?unread=true' : ''}`,
  notificationRead: (id: string) => `/notifications/${id}/read`,
  notificationReadAll: () => '/notifications/read-all',
  unreadCount: () => '/notifications/unread-count',
  // payouts
  payouts: () => '/payouts',
  // public
  announcements: () => '/announcements',
  // mfa
  mfaStatus: () => '/mfa/status',
  mfaEnroll: () => '/mfa/enroll',
  mfaVerify: () => '/mfa/verify',
  mfaChallenge: () => '/mfa/challenge',
  mfaRecovery: () => '/mfa/recovery',
  mfaDisable: () => '/mfa/disable',
  // analytics
  analytics: () => '/me/analytics',
  analyticsEquity: () => '/me/analytics/equity',
  analyticsDrawdown: () => '/me/analytics/drawdown',
  analyticsWinLoss: () => '/me/analytics/winloss',
  analyticsBySymbol: () => '/me/analytics/by-symbol',
  analyticsMonthly: () => '/me/analytics/monthly',
  analyticsTds: () => '/me/analytics/tds',
  // help
  helpArticles: (q?: string) => `/help${q ? `?q=${encodeURIComponent(q)}` : ''}`,
  helpArticle: (slug: string) => `/help/${slug}`,
  tickets: () => '/tickets',
  ticket: (id: string) => `/tickets/${id}`,
  ticketReply: (id: string) => `/tickets/${id}/reply`,
  // sessions / login history
  sessions: () => '/auth/sessions',
  loginHistory: () => '/auth/login-history',
  revokeSession: (id: string) => `/auth/sessions/${id}/revoke`,
  // banks
  banks: () => '/banks',
  // suspensions for current user (queried via /me/suspensions through users/me)
};
