import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.tradingAccount.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' },
      include: { plan: { select: { code: true, name: true, accountSizeInr: true, splitPctTrader: true } } },
    });
  }

  byId(userId: string, id: string) {
    return this.prisma.tradingAccount.findFirst({
      where: { id, userId },
      include: { plan: true, stateLogs: { take: 50, orderBy: { at: 'desc' } } },
    });
  }

  async createFromPurchase(purchaseId: string) {
    const purchase = await this.prisma.purchase.findUnique({ where: { id: purchaseId }, include: { plan: true } });
    if (!purchase || purchase.status !== 'PAID') throw new BadRequestException('purchase not paid');
    const existing = await this.prisma.tradingAccount.findFirst({ where: { purchaseId } });
    if (existing) return existing;
    const balance = new Prisma.Decimal(purchase.plan.accountSizeInr.toString());
    return this.prisma.tradingAccount.create({
      data: {
        userId: purchase.userId, planId: purchase.planId, purchaseId: purchase.id,
        phase: purchase.plan.steps === 1 ? 'VERIFICATION' : 'CHALLENGE',
        step: 1,
        balanceInr: balance, equityInr: balance, peakEquityInr: balance,
        status: 'PENDING_COOLING',
        startedAt: purchase.coolingUntil ?? null,
      },
    });
  }

  async activateIfCoolingPassed(accountId: string) {
    const a = await this.prisma.tradingAccount.findUnique({ where: { id: accountId }, include: { purchase: true } });
    if (!a) throw new NotFoundException();
    if (a.status !== 'PENDING_COOLING') return a;
    if (a.purchase?.coolingUntil && a.purchase.coolingUntil > new Date()) {
      throw new BadRequestException('cooling period still active');
    }
    return this.prisma.tradingAccount.update({ where: { id: accountId }, data: { status: 'ACTIVE', startedAt: new Date() } });
  }

  async byIdAdmin(id: string) {
    return this.prisma.tradingAccount.findUnique({
      where: { id },
      include: {
        plan: true,
        user: { select: { id: true, email: true, name: true } },
        stateLogs: { take: 100, orderBy: { at: 'desc' } },
      },
    });
  }

  async listAdmin(p: PaginationDto, filter: { status?: AccountStatus } = {}) {
    const where: any = {};
    if (filter.status) where.status = filter.status;
    if (p.q) where.OR = [{ id: p.q }, { user: { email: { contains: p.q, mode: 'insensitive' } } }];
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.tradingAccount.findMany({
        where, take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' },
        include: { plan: { select: { code: true, name: true } }, user: { select: { email: true, name: true } } },
      }),
      this.prisma.tradingAccount.count({ where }),
    ]);
    return page(rows, total, p);
  }

  async setStatus(id: string, status: AccountStatus, reason: string | undefined) {
    const a = await this.prisma.tradingAccount.findUnique({ where: { id } });
    if (!a) throw new NotFoundException();
    return this.prisma.tradingAccount.update({
      where: { id },
      data: { status, breachedAt: status === 'BREACHED' ? new Date() : a.breachedAt, breachReason: status === 'BREACHED' ? reason : a.breachReason },
    });
  }

  async breach(id: string, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const a = await tx.tradingAccount.update({ where: { id }, data: { status: 'BREACHED', breachedAt: new Date(), breachReason: reason } });
      await tx.accountStateLog.create({ data: { accountId: id, equity: a.equityInr, ddUsedPct: a.maxDdUsedPct, dailyDdPct: a.dailyDdUsedPct, trigger: `BREACH:${reason}` } });
      return a;
    });
  }
}
