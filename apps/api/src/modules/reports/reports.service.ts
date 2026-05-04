import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async overview() {
    const [users, paidPurchases, accounts, fundedAccounts, breachedAccounts, payouts, openSuspensions] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.purchase.count({ where: { status: 'PAID' } }),
      this.prisma.tradingAccount.count(),
      this.prisma.tradingAccount.count({ where: { phase: 'FUNDED' } }),
      this.prisma.tradingAccount.count({ where: { status: 'BREACHED' } }),
      this.prisma.payout.aggregate({ _sum: { netInr: true }, where: { status: 'PAID' } }),
      this.prisma.suspension.count({ where: { status: 'ACTIVE' } }),
    ]);
    return {
      users, paidPurchases, accounts, fundedAccounts, breachedAccounts,
      totalNetPaid: payouts._sum.netInr ?? 0, openSuspensions,
    };
  }

  async revenue(days = 30) {
    const since = new Date(Date.now() - days * 86400_000);
    const purchases = await this.prisma.purchase.findMany({
      where: { status: 'PAID', paidAt: { gte: since } },
      select: { totalInr: true, paidAt: true, planId: true },
    });
    const byDay = new Map<string, { totalInr: number; count: number }>();
    let grossInr = 0;
    for (const p of purchases) {
      if (!p.paidAt) continue;
      const day = p.paidAt.toISOString().slice(0, 10);
      const b = byDay.get(day) ?? { totalInr: 0, count: 0 };
      b.totalInr += p.totalInr;
      b.count++;
      byDay.set(day, b);
      grossInr += p.totalInr;
    }
    const planAgg = await this.prisma.purchase.groupBy({
      by: ['planId'],
      where: { status: 'PAID', paidAt: { gte: since } },
      _sum: { totalInr: true }, _count: true,
    });
    const planMeta = await this.prisma.plan.findMany({ where: { id: { in: planAgg.map((a) => a.planId) } }, select: { id: true, code: true, name: true } });
    return {
      grossInr,
      orderCount: purchases.length,
      byDay: Array.from(byDay.entries()).map(([day, v]) => ({ day, ...v })).sort((a, b) => a.day.localeCompare(b.day)),
      byPlan: planAgg.map((a) => {
        const m = planMeta.find((x) => x.id === a.planId);
        return { planId: a.planId, code: m?.code, name: m?.name, totalInr: a._sum.totalInr ?? 0, count: a._count };
      }),
    };
  }

  async funnel() {
    const [signups, kycApproved, paid, traded, funded] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.kycRecord.count({ where: { status: 'APPROVED' } }),
      this.prisma.purchase.count({ where: { status: 'PAID' } }),
      this.prisma.tradingAccount.count({ where: { status: { in: ['ACTIVE', 'PASSED', 'BREACHED'] } } }),
      this.prisma.tradingAccount.count({ where: { phase: 'FUNDED' } }),
    ]);
    return [
      { stage: 'Signed up', count: signups },
      { stage: 'KYC approved', count: kycApproved },
      { stage: 'Paid', count: paid },
      { stage: 'Started trading', count: traded },
      { stage: 'Funded', count: funded },
    ];
  }

  async liability() {
    const [pendingApproval, approvedNotPaid, paidLast30d] = await this.prisma.$transaction([
      this.prisma.payout.aggregate({ _sum: { netInr: true }, _count: true, where: { status: 'REQUESTED' } }),
      this.prisma.payout.aggregate({ _sum: { netInr: true }, _count: true, where: { status: 'APPROVED' } }),
      this.prisma.payout.aggregate({ _sum: { netInr: true }, _count: true, where: { status: 'PAID', paidAt: { gte: new Date(Date.now() - 30 * 86400_000) } } }),
    ]);
    return {
      pendingApproval: { netInr: pendingApproval._sum.netInr ?? 0, count: pendingApproval._count },
      approvedNotPaid: { netInr: approvedNotPaid._sum.netInr ?? 0, count: approvedNotPaid._count },
      paidLast30d: { netInr: paidLast30d._sum.netInr ?? 0, count: paidLast30d._count },
    };
  }

  async passRates() {
    const accounts = await this.prisma.tradingAccount.findMany({
      include: { plan: { select: { code: true, name: true } } },
      where: { status: { in: ['ACTIVE', 'PASSED', 'BREACHED'] } },
    });
    const map = new Map<string, { code: string; name: string; total: number; passed: number; breached: number }>();
    for (const a of accounts) {
      const k = a.planId;
      const m = map.get(k) ?? { code: a.plan.code, name: a.plan.name, total: 0, passed: 0, breached: 0 };
      m.total++;
      if (a.phase === 'FUNDED') m.passed++;
      if (a.status === 'BREACHED') m.breached++;
      map.set(k, m);
    }
    return Array.from(map.values()).map((m) => ({
      ...m,
      passRate: m.total ? (m.passed / m.total) * 100 : 0,
      breachRate: m.total ? (m.breached / m.total) * 100 : 0,
    }));
  }

  async tdsAdmin(days = 365) {
    const since = new Date(Date.now() - days * 86400_000);
    const payouts = await this.prisma.payout.findMany({
      where: { status: 'PAID', paidAt: { gte: since } },
      select: { tdsInr: true, amountInr: true, netInr: true, paidAt: true, userId: true },
    });
    const totalTds = payouts.reduce((s, p) => s + p.tdsInr, 0);
    const totalGross = payouts.reduce((s, p) => s + p.amountInr, 0);
    const totalNet = payouts.reduce((s, p) => s + p.netInr, 0);
    return { count: payouts.length, totalTds, totalGross, totalNet };
  }
}
