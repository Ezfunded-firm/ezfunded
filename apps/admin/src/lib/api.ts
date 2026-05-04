// Admin API client. Cookie-based auth via /admin/auth/refresh.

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

export const A = {
  meAdmin: '/admin/auth/me',
  reqOtp: '/admin/auth/otp/request',
  verifyOtp: '/admin/auth/otp/verify',
  logout: '/admin/auth/logout',
  // resources
  users: '/admin/users',
  user: (id: string) => `/admin/users/${id}`,
  userStatus: (id: string) => `/admin/users/${id}/status`,

  kyc: '/admin/kyc',
  kycDecide: (id: string) => `/admin/kyc/${id}/review`,

  accounts: '/admin/accounts',
  accountAction: (id: string) => `/admin/accounts/${id}/action`,

  orders: '/admin/orders',
  trades: '/admin/trades',

  payouts: '/admin/payouts',
  payoutApprove: (id: string) => `/admin/payouts/${id}/approve`,
  payoutReject: (id: string) => `/admin/payouts/${id}/reject`,
  payoutPay: (id: string) => `/admin/payouts/${id}/pay`,
  tdsReports: '/admin/reports/tds',

  suspensions: '/admin/suspensions',
  suspensionLift: (id: string) => `/admin/suspensions/${id}/lift`,

  plans: '/admin/plans',
  plan: (id: string) => `/admin/plans/${id}`,

  coupons: '/admin/coupons',
  coupon: (id: string) => `/admin/coupons/${id}`,

  rules: '/admin/rules',
  rule: (id: string) => `/admin/rules/${id}`,
  ruleActivate: (id: string) => `/admin/rules/${id}/activate`,

  instruments: '/admin/instruments',
  instrumentWhitelist: (token: string) => `/admin/instruments/${token}/whitelist`,
  instrument: (token: string) => `/admin/instruments/${token}`,

  stockMasterStatus: '/admin/stock-master/status',
  stockMasterSync: '/admin/stock-master/sync',
  stockMasterSeedIndices: '/admin/stock-master/seed-indices',
  stockMasterApplyWhitelist: '/admin/stock-master/apply-default-whitelist',

  fraud: '/admin/fraud',
  fraudRisk: '/admin/fraud/risk',
  fraudIp: '/admin/fraud/ip-clusters',
  fraudDevice: '/admin/fraud/device-clusters',
  fraudIdentity: '/admin/fraud/identity',

  reports: '/admin/reports',
  reportsRevenue: '/admin/reports/revenue',
  reportsFunnel: '/admin/reports/funnel',
  reportsLiability: '/admin/reports/liability',
  reportsPassRates: '/admin/reports/pass-rates',

  systemConfig: '/admin/system/config',
  systemFlags: '/admin/system/flags',

  team: '/admin/team',
  roles: '/admin/team/roles/all',
  role: (id: string) => `/admin/team/roles/${id}`,
  permissions: '/admin/team/permissions',

  live: '/admin/live',
  liveActivity: '/admin/live/activity',
  liveFeed: '/admin/live/feed',
  liveBreakers: '/admin/live/circuit-breakers',
};

