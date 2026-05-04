import { Injectable } from '@nestjs/common';
import { Order, Plan, RuleSet, TradingAccount } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RulesService } from '../rules/rules.service';
import { RuleSetDoc } from '../rules/rules.types';

export type RiskCheckInput = {
  account: TradingAccount;
  plan: Plan;
  proposed: {
    instrumentToken: string;
    side: 'BUY' | 'SELL';
    qty: number;
    price: number;
    stopLoss: number;
    type: 'MARKET' | 'LIMIT' | 'SL' | 'SL_M';
  };
};

export type RiskCheckResult = { ok: true } | { ok: false; reason: string };

@Injectable()
export class RiskEngineService {
  constructor(private prisma: PrismaService, private rules: RulesService) {}

  private getRuleSetDoc(rs: RuleSet | null): RuleSetDoc | null {
    return (rs?.rules as unknown as RuleSetDoc) ?? null;
  }

  async loadActiveDoc(planRuleSetId?: string | null): Promise<RuleSetDoc | null> {
    if (planRuleSetId) {
      const rs = await this.prisma.ruleSet.findUnique({ where: { id: planRuleSetId } });
      if (rs) return this.getRuleSetDoc(rs);
    }
    const rs = await this.rules.byName('default');
    return this.getRuleSetDoc(rs);
  }

  async check(input: RiskCheckInput): Promise<RiskCheckResult> {
    const { account, plan, proposed } = input;
    const doc = await this.loadActiveDoc(plan.ruleSetId);
    if (!doc) return { ok: false, reason: 'no active rule set; admin must create one' };
    const u = doc.universal;

    if (account.status !== 'ACTIVE') return { ok: false, reason: `account ${account.status}` };

    // Trading hours
    const now = new Date();
    const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const hhmm = ist.getHours() * 100 + ist.getMinutes();
    const [sh, sm] = u.tradingHoursIst.start.split(':').map(Number);
    const [eh, em] = u.tradingHoursIst.end.split(':').map(Number);
    const startMin = sh * 100 + sm;
    const endMin = eh * 100 + em;
    if (hhmm < startMin || hhmm > endMin) return { ok: false, reason: 'outside trading hours' };

    // Whitelist
    if (u.symbolWhitelistOnly) {
      const inst = await this.prisma.instrument.findUnique({ where: { token: proposed.instrumentToken } });
      if (!inst || !inst.whitelisted) return { ok: false, reason: 'instrument not whitelisted' };
    }

    // Mandatory stop-loss
    if (!proposed.stopLoss || proposed.stopLoss <= 0) return { ok: false, reason: 'stop-loss is mandatory' };

    // Max risk per trade (qty * |entry - SL|) <= maxRiskPctPerTrade * equity
    const equity = Number(account.equityInr);
    const risk = proposed.qty * Math.abs(proposed.price - proposed.stopLoss);
    const maxRisk = (equity * u.maxRiskPctPerTrade) / 100;
    if (risk > maxRisk) return { ok: false, reason: `risk ${risk.toFixed(2)} exceeds ${u.maxRiskPctPerTrade}% cap (₹${maxRisk.toFixed(2)})` };

    // Daily trade count
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const tradesToday = await this.prisma.order.count({
      where: { accountId: account.id, placedAt: { gte: todayStart }, status: { in: ['FILLED', 'PARTIAL', 'WORKING'] } },
    });
    if (tradesToday >= u.maxTradesPerDay) return { ok: false, reason: `daily trade cap reached (${u.maxTradesPerDay})` };

    // Open positions
    const openPositions = await this.prisma.position.count({ where: { accountId: account.id, status: 'OPEN' } });
    if (openPositions >= u.maxOpenPositions) return { ok: false, reason: `max open positions (${u.maxOpenPositions}) reached` };

    // Forbid hedge same symbol
    if (u.forbidHedgeSameSymbol) {
      const opposite = await this.prisma.position.findFirst({
        where: { accountId: account.id, instrumentToken: proposed.instrumentToken, status: 'OPEN', side: proposed.side === 'BUY' ? 'SELL' : 'BUY' },
      });
      if (opposite) return { ok: false, reason: 'hedge in same symbol forbidden' };
    }

    // Order rate limit (last 60s)
    const oneMinAgo = new Date(Date.now() - 60_000);
    const recent = await this.prisma.order.count({ where: { accountId: account.id, placedAt: { gte: oneMinAgo } } });
    if (recent >= u.maxOrderRatePerMin) return { ok: false, reason: `order rate cap (${u.maxOrderRatePerMin}/min)` };

    return { ok: true };
  }

  async checkBreach(account: TradingAccount, plan: Plan): Promise<{ breach: boolean; reason?: string }> {
    const doc = await this.loadActiveDoc(plan.ruleSetId);
    if (!doc) return { breach: false };
    const stepRule = doc.challenge.steps.find((s) => s.step === account.step);
    const peak = Number(account.peakEquityInr);
    const eq = Number(account.equityInr);
    const ddPct = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
    const maxDd = stepRule?.maxDdPct ?? doc.funded.trailingDdPct;
    if (ddPct > maxDd) return { breach: true, reason: `max DD ${ddPct.toFixed(2)}% > ${maxDd}%` };

    const dailyPct = Number(account.dailyDdUsedPct);
    const dailyMax = stepRule?.dailyDdPct ?? doc.funded.dailyDdPct;
    if (dailyPct > dailyMax) return { breach: true, reason: `daily DD ${dailyPct.toFixed(2)}% > ${dailyMax}%` };

    return { breach: false };
  }
}
