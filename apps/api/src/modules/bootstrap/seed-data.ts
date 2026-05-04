// Default catalogue seeded on first boot. Admin can edit / disable / extend
// any of these via /admin/plans, /admin/rules, /admin/coupons.

import { RuleSetDoc } from '../rules/rules.types';

export const DEFAULT_RULES: RuleSetDoc = {
  universal: {
    tradingHoursIst: { start: '09:20', end: '15:20' },
    exitOnlyMinutesBeforeClose: 5,
    maxRiskPctPerTrade: 1.0,
    mandatorySlWithinSec: 15,
    maxOpenPositions: 3,
    maxTradesPerDay: 6,
    maxOrderRatePerMin: 15,
    maxLotSizePctOfMargin: 25,
    forbidHedgeSameSymbol: true,
    maxSlippagePct: 0.05,
    symbolWhitelistOnly: true,
    forceSquareOffAtIst: '15:20',
  },
  challenge: {
    steps: [
      { step: 1, profitTargetPct: 8, maxDdPct: 4, dailyDdPct: 2, minDays: 7, maxDays: 30, bestDayCapPct: 25 },
      { step: 2, profitTargetPct: 5, maxDdPct: 4, dailyDdPct: 2, minDays: 7, maxDays: 45, bestDayCapPct: 25 },
      { step: 3, profitTargetPct: 4, maxDdPct: 3.5, dailyDdPct: 1.5, minDays: 7, maxDays: 60, bestDayCapPct: 20 },
    ],
  },
  funded: {
    firstPayoutProfitTargetPct: 6,
    trailingDdPct: 4,
    dailyDdPct: 1.5,
    minTradingDays: 14,
    payoutCoolDownDays: 21,
    firstPayoutCapInr: 4000,
    subsequentPayoutCapInr: 15000,
    inactivityDaysClose: 21,
  },
};

export type SeedPlan = {
  code: string;
  name: string;
  description: string;
  feeInr: number;
  accountSizeInr: number;
  steps: number;
  splitPctTrader: number;
  features: string[];
  sortOrder: number;
};

// 4 plans from the v3 spec — admin can edit price, account size, splits via admin console.
export const DEFAULT_PLANS: SeedPlan[] = [
  {
    code: 'STARTER', name: 'Starter',
    description: '3-Step evaluation for first-time challengers.',
    feeInr: 4999, accountSizeInr: 100000, steps: 3, splitPctTrader: 70,
    features: [
      '8% / 5% / 4% profit targets',
      '4% trailing DD · 2% daily DD',
      'Min 7 trading days per step',
      '70 / 30 profit split (trader / firm)',
      'Top-30 F&O + index options',
    ],
    sortOrder: 10,
  },
  {
    code: 'PRO', name: 'Pro',
    description: '2-Step evaluation for serious returning traders.',
    feeInr: 6999, accountSizeInr: 200000, steps: 2, splitPctTrader: 75,
    features: [
      '8% / 5% profit targets',
      '4% / 3.5% trailing DD',
      'Min 7 trading days per step',
      '75 / 25 profit split',
      '2× account size vs Starter',
    ],
    sortOrder: 20,
  },
  {
    code: 'ELITE', name: 'Elite',
    description: '2-Step evaluation with the largest account and best split.',
    feeInr: 14999, accountSizeInr: 500000, steps: 2, splitPctTrader: 80,
    features: [
      '7% / 4% profit targets',
      '4% / 3% trailing DD',
      '₹5L simulated capital',
      '80 / 20 profit split',
      'Account scaling up to ₹10L (after 5 payouts)',
    ],
    sortOrder: 30,
  },
  {
    code: 'INSTANT', name: 'Instant Funded',
    description: '1-Step verification — pay to skip the long evaluation.',
    feeInr: 24999, accountSizeInr: 200000, steps: 1, splitPctTrader: 70,
    features: [
      '5% verification target only',
      '3% trailing DD · 1.5% daily DD',
      'Min 10 trading days',
      '70 / 30 profit split',
      'Same strict rules; fastest path to payouts',
    ],
    sortOrder: 40,
  },
];
