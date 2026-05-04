import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SmartApiService } from '../tick-gateway/smartapi.service';

@Injectable()
export class LiveOpsService {
  constructor(private prisma: PrismaService, private smart: SmartApiService) {}

  async opsDashboard() {
    const since24h = new Date(Date.now() - 24 * 3600_000);
    const [activeUsers, openOrders, openPositions, pendingPayouts, openSuspensions, breachedAccounts, ticketsOpen, kycPending, signupsLast24, ordersLast24] = await this.prisma.$transaction([
      this.prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: new Date() } } }),
      this.prisma.order.count({ where: { status: 'WORKING' } }),
      this.prisma.position.count({ where: { status: 'OPEN' } }),
      this.prisma.payout.aggregate({ _sum: { netInr: true }, _count: true, where: { status: 'REQUESTED' } }),
      this.prisma.suspension.count({ where: { status: 'ACTIVE' } }),
      this.prisma.tradingAccount.count({ where: { status: 'BREACHED' } }),
      this.prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS', 'WAITING'] } } }),
      this.prisma.kycRecord.count({ where: { status: { in: ['PENDING', 'IN_REVIEW'] } } }),
      this.prisma.user.count({ where: { createdAt: { gte: since24h } } }),
      this.prisma.order.count({ where: { placedAt: { gte: since24h } } }),
    ]);
    return {
      activeUsers, openOrders, openPositions,
      pendingPayoutsInr: pendingPayouts._sum.netInr ?? 0, pendingPayoutsCount: pendingPayouts._count,
      openSuspensions, breachedAccounts, ticketsOpen, kycPending,
      signupsLast24, ordersLast24,
      tickFeed: this.smart.status(),
    };
  }

  async activity() {
    const recentOrders = await this.prisma.order.findMany({
      take: 50, orderBy: { placedAt: 'desc' },
      include: { account: { select: { user: { select: { email: true, name: true } } } } },
    });
    const recentTrades = await this.prisma.trade.findMany({
      take: 50, orderBy: { executedAt: 'desc' },
      include: { account: { select: { user: { select: { email: true } } } } },
    });
    return { recentOrders, recentTrades };
  }

  feedHealth() { return this.smart.status(); }

  /** Returns thresholds + current values from spec section 3.6. */
  async circuitBreakers() {
    const since24h = new Date(Date.now() - 24 * 3600_000);
    const [pendingPayouts, monthlyRevenueAgg] = await this.prisma.$transaction([
      this.prisma.payout.aggregate({ _sum: { netInr: true }, where: { status: { in: ['REQUESTED', 'APPROVED'] } } }),
      this.prisma.purchase.aggregate({ _sum: { totalInr: true }, where: { status: 'PAID', paidAt: { gte: new Date(Date.now() - 30 * 86400_000) } } }),
    ]);
    const fraudFlags24h = await this.prisma.suspension.count({ where: { createdAt: { gte: since24h } } });
    const fillsLast24h = await this.prisma.trade.aggregate({ _sum: { pnl: true }, where: { executedAt: { gte: since24h } } });
    const monthlyRevenue = monthlyRevenueAgg._sum.totalInr ?? 0;
    const pendingPayoutsInr = pendingPayouts._sum.netInr ?? 0;
    const liabilityPct = monthlyRevenue > 0 ? (pendingPayoutsInr / monthlyRevenue) * 100 : 0;
    return [
      { id: 'liability', label: 'Pending payout liability', value: `${liabilityPct.toFixed(1)}%`, threshold: '> 25% of monthly revenue', tripped: liabilityPct > 25 },
      { id: 'platform_pl', label: 'Platform 24h sim P&L', value: `₹${(Number(fillsLast24h._sum.pnl ?? 0) / 100000).toFixed(2)}L`, threshold: '> ₹25L = freeze', tripped: Number(fillsLast24h._sum.pnl ?? 0) > 2500000 },
      { id: 'fraud_24h', label: 'Fraud flags (24h)', value: String(fraudFlags24h), threshold: '> 10 = pause signups', tripped: fraudFlags24h > 10 },
      { id: 'tick_feed', label: 'Tick feed lag', value: this.smart.status().lastTickAgoMs ? `${this.smart.status().lastTickAgoMs} ms` : 'no data', threshold: '> 500ms sustained = pause new orders', tripped: (this.smart.status().lastTickAgoMs ?? 0) > 500 },
    ];
  }
}
