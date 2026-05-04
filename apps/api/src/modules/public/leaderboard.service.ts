import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type LeaderboardWindow = 'week' | 'month' | 'all';

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  /** Top funded traders by realized profit. Anonymised by handle (no PII). */
  async top(window: LeaderboardWindow = 'all', limit = 25) {
    const since = window === 'week' ? new Date(Date.now() - 7 * 86400_000)
      : window === 'month' ? new Date(Date.now() - 30 * 86400_000)
      : null;
    const tradeWhere: Prisma.TradeWhereInput = since ? { executedAt: { gte: since } } : {};
    // Aggregate pnl by accountId for funded accounts only
    const grouped = await this.prisma.trade.groupBy({
      by: ['accountId'], where: tradeWhere,
      _sum: { pnl: true }, _count: true,
      orderBy: { _sum: { pnl: 'desc' } }, take: limit,
    });
    if (grouped.length === 0) return [];
    const accounts = await this.prisma.tradingAccount.findMany({
      where: { id: { in: grouped.map((g) => g.accountId) }, phase: 'FUNDED' },
      include: { user: { include: { profile: { select: { handle: true } } } }, plan: { select: { code: true } } },
    });
    const map = new Map(accounts.map((a) => [a.id, a]));
    return grouped
      .map((g) => {
        const a = map.get(g.accountId);
        if (!a) return null;
        return {
          handle: a.user.profile?.handle ?? `Trader-${a.userId.slice(-6)}`,
          plan: a.plan.code,
          trades: g._count,
          pnl: Number(g._sum.pnl ?? 0),
        };
      })
      .filter(Boolean);
  }
}
