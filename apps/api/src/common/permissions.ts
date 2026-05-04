export const PERMISSIONS = {
  USERS_READ: 'users.read',
  USERS_WRITE: 'users.write',
  KYC_REVIEW: 'kyc.review',
  PLANS_WRITE: 'plans.write',
  COUPONS_WRITE: 'coupons.write',
  RULES_WRITE: 'rules.write',
  INSTRUMENTS_WRITE: 'instruments.write',
  ACCOUNTS_WRITE: 'accounts.write',
  ORDERS_READ: 'orders.read',
  TRADES_READ: 'trades.read',
  PAYOUTS_REVIEW: 'payouts.review',
  SUSPENSIONS_WRITE: 'suspensions.write',
  ANNOUNCEMENTS_WRITE: 'announcements.write',
  TICKETS_WRITE: 'tickets.write',
  SYSTEM_WRITE: 'system.write',
  AUDIT_READ: 'audit.read',
  TEAM_WRITE: 'team.write',
  REPORTS_READ: 'reports.read',
  FRAUD_READ: 'fraud.read',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];
export const ALL_PERMISSIONS = Object.values(PERMISSIONS);
