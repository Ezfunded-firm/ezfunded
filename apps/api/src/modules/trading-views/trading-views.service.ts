import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class TradingViewsService {
  constructor(private prisma: PrismaService) {}

  positions(userId: string, accountId?: string, status?: 'OPEN' | 'CLOSED') {
    return this.prisma.position.findMany({
      where: {
        account: { userId },
        ...(accountId ? { accountId } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { openedAt: 'desc' }, take: 200,
    });
  }

  positionById(userId: string, id: string) {
    return this.prisma.position.findFirst({ where: { id, account: { userId } } });
  }

  trades(userId: string, accountId?: string) {
    return this.prisma.trade.findMany({
      where: { account: { userId }, ...(accountId ? { accountId } : {}) },
      orderBy: { executedAt: 'desc' }, take: 500,
    });
  }

  tradeById(userId: string, id: string) {
    return this.prisma.trade.findFirst({ where: { id, account: { userId } } });
  }

  async tradesAdmin(p: PaginationDto) {
    const where = p.q ? { OR: [{ symbol: { contains: p.q, mode: 'insensitive' as const } }, { id: p.q }] } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.trade.findMany({ where, take: p.limit, skip: p.offset, orderBy: { executedAt: 'desc' }, include: { account: { select: { userId: true } } } }),
      this.prisma.trade.count({ where }),
    ]);
    return page(rows, total, p);
  }
}
