import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async overview(userId: string, accountId?: string) {
    const where = { account: { userId }, ...(accountId ? { accountId } : {}) };
    const trades = await this.prisma.trade.findMany({
      where, orderBy: { executedAt: 'asc' },
      select: { id: true, pnl: true, executedAt: true, symbol: true, side: true, qty: true, price: true },
    });
    let wins = 0, losses = 0, sumWin = 0, sumLoss = 0, largestWin = 0, largestLoss = 0;
    for (const t of trades) {
      const p = Number(t.pnl);
      if (p > 0) { wins++; sumWin += p; if (p > largestWin) largestWin = p; }
      else if (p < 0) { losses++; sumLoss += Math.abs(p); if (Math.abs(p) > largestLoss) largestLoss = Math.abs(p); }
    }
    const total = trades.length;
    const winRate = total ? (wins / total) * 100 : 0;
    const avgWin = wins ? sumWin / wins : 0;
    const avgLoss = losses ? sumLoss / losses : 0;
    const profitFactor = sumLoss > 0 ? sumWin / sumLoss : sumWin > 0 ? Infinity : 0;
    const netPnl = sumWin - sumLoss;
    return {
      totals: { trades: total, wins, losses, netPnl, winRate, avgWin, avgLoss, profitFactor: isFinite(profitFactor) ? profitFactor : 0, largestWin, largestLoss },
    };
  }

  async equity(userId: string, accountId?: string) {
    const accounts = await this.prisma.tradingAccount.findMany({ where: { userId, ...(accountId ? { id: accountId } : {}) }, select: { id: true } });
    const ids = accounts.map((a) => a.id);
    if (!ids.length) return { points: [] };
    const logs = await this.prisma.accountStateLog.findMany({
      where: { accountId: { in: ids } },
      orderBy: { at: 'asc' }, take: 1000,
      select: { at: true, equity: true, ddUsedPct: true },
    });
    return { points: logs.map((l) => ({ at: l.at, equity: Number(l.equity), dd: Number(l.ddUsedPct) })) };
  }

  async drawdown(userId: string, accountId?: string) {
    const points = (await this.equity(userId, accountId)).points;
    return { points: points.map((p) => ({ at: p.at, dd: p.dd })) };
  }

  async winLoss(userId: string, accountId?: string) {
    const where = { account: { userId }, ...(accountId ? { accountId } : {}) };
    const trades = await this.prisma.trade.findMany({ where, select: { pnl: true, executedAt: true } });
    const buckets = new Map<string, { wins: number; losses: number; netPnl: number }>();
    for (const t of trades) {
      const day = t.executedAt.toISOString().slice(0, 10);
      const b = buckets.get(day) ?? { wins: 0, losses: 0, netPnl: 0 };
      const p = Number(t.pnl);
      if (p >= 0) b.wins++;
      else b.losses++;
      b.netPnl += p;
      buckets.set(day, b);
    }
    return Array.from(buckets.entries()).map(([day, v]) => ({ day, ...v })).sort((a, b) => a.day.localeCompare(b.day));
  }

  async bySymbol(userId: string, accountId?: string) {
    const where = { account: { userId }, ...(accountId ? { accountId } : {}) };
    const trades = await this.prisma.trade.findMany({ where, select: { symbol: true, pnl: true } });
    const map = new Map<string, { trades: number; netPnl: number; wins: number; losses: number }>();
    for (const t of trades) {
      const m = map.get(t.symbol) ?? { trades: 0, netPnl: 0, wins: 0, losses: 0 };
      m.trades++;
      const p = Number(t.pnl);
      m.netPnl += p;
      if (p >= 0) m.wins++; else m.losses++;
      map.set(t.symbol, m);
    }
    return Array.from(map.entries()).map(([symbol, v]) => ({ symbol, ...v, winRate: v.trades ? (v.wins / v.trades) * 100 : 0 })).sort((a, b) => b.netPnl - a.netPnl);
  }

  async monthly(userId: string, accountId?: string) {
    const where = { account: { userId }, ...(accountId ? { accountId } : {}) };
    const trades = await this.prisma.trade.findMany({ where, select: { pnl: true, executedAt: true } });
    const map = new Map<string, number>();
    for (const t of trades) {
      const ym = t.executedAt.toISOString().slice(0, 7);
      map.set(ym, (map.get(ym) ?? 0) + Number(t.pnl));
    }
    return Array.from(map.entries()).map(([month, netPnl]) => ({ month, netPnl })).sort((a, b) => a.month.localeCompare(b.month));
  }

  /** TDS summary by financial year (Apr-Mar) for paid payouts. */
  async tdsSummary(userId: string) {
    const payouts = await this.prisma.payout.findMany({
      where: { userId, status: 'PAID' },
      orderBy: { paidAt: 'desc' },
      select: { id: true, amountInr: true, tdsInr: true, netInr: true, paidAt: true, certificateS3Key: true },
    });
    const fyKey = (d: Date) => {
      const m = d.getMonth();
      const y = d.getFullYear();
      return m >= 3 ? `${y}-${(y + 1).toString().slice(2)}` : `${y - 1}-${y.toString().slice(2)}`;
    };
    const fyMap = new Map<string, { totalGross: number; totalTds: number; totalNet: number; count: number }>();
    for (const p of payouts) {
      if (!p.paidAt) continue;
      const fy = fyKey(p.paidAt);
      const f = fyMap.get(fy) ?? { totalGross: 0, totalTds: 0, totalNet: 0, count: 0 };
      f.totalGross += p.amountInr;
      f.totalTds += p.tdsInr;
      f.totalNet += p.netInr;
      f.count++;
      fyMap.set(fy, f);
    }
    return {
      payouts,
      financialYears: Array.from(fyMap.entries()).map(([fy, v]) => ({ fy, ...v })).sort((a, b) => b.fy.localeCompare(a.fy)),
    };
  }
}
