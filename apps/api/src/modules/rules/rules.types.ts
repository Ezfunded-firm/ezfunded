// Rule DSL — fully serializable JSON. Admin can edit via /admin/rules.
// The risk-engine consumes the active RuleSet by name.

export type RuleSetDoc = {
  universal: UniversalRules;
  challenge: { steps: StepRule[] };
  funded: FundedRules;
};

export type UniversalRules = {
  tradingHoursIst: { start: string; end: string };
  exitOnlyMinutesBeforeClose: number;
  maxRiskPctPerTrade: number;
  mandatorySlWithinSec: number;
  maxOpenPositions: number;
  maxTradesPerDay: number;
  maxOrderRatePerMin: number;
  maxLotSizePctOfMargin: number;
  forbidHedgeSameSymbol: boolean;
  maxSlippagePct: number;
  symbolWhitelistOnly: boolean;
  forceSquareOffAtIst: string;
};

export type StepRule = {
  step: number;
  profitTargetPct: number;
  maxDdPct: number;
  dailyDdPct: number;
  minDays: number;
  maxDays: number;
  bestDayCapPct: number;
};

export type FundedRules = {
  firstPayoutProfitTargetPct: number;
  trailingDdPct: number;
  dailyDdPct: number;
  minTradingDays: number;
  payoutCoolDownDays: number;
  firstPayoutCapInr: number;
  subsequentPayoutCapInr: number;
  inactivityDaysClose: number;
};
