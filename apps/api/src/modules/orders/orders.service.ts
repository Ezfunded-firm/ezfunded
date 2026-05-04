import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RiskEngineService } from '../risk-engine/risk-engine.service';
import { TickStateService } from '../tick-gateway/tick-state.service';
import { SimulatorService } from './simulator.service';
import { PaginationDto, page } from '../../common/pagination.dto';

export type PlaceOrderInput = {
  accountId: string;
  instrumentToken: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT' | 'SL' | 'SL_M';
  qty: number;
  price?: number;
  triggerPrice?: number;
  stopLoss: number;
  takeProfit?: number;
};

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private risk: RiskEngineService,
    private tickState: TickStateService,
    private sim: SimulatorService,
  ) {}

  async place(userId: string, input: PlaceOrderInput) {
    const account = await this.prisma.tradingAccount.findFirst({ where: { id: input.accountId, userId }, include: { plan: true } });
    if (!account) throw new NotFoundException('account not found');

    const instrument = await this.prisma.instrument.findUnique({ where: { token: input.instrumentToken } });
    if (!instrument) throw new BadRequestException('unknown instrument');

    const tick = await this.tickState.getLatest(input.instrumentToken);
    const referencePrice = input.type === 'MARKET' ? tick?.ltp : (input.price ?? input.triggerPrice ?? tick?.ltp);
    if (!referencePrice) throw new BadRequestException('no live price for instrument');

    const check = await this.risk.check({
      account, plan: account.plan,
      proposed: {
        instrumentToken: input.instrumentToken, side: input.side, qty: input.qty,
        price: referencePrice, stopLoss: input.stopLoss, type: input.type,
      },
    });
    if (!check.ok) {
      // record rejected order for audit
      const rej = await this.prisma.order.create({
        data: {
          accountId: account.id, instrumentToken: input.instrumentToken, symbol: instrument.symbol,
          side: input.side, type: input.type, qty: input.qty,
          price: input.price ? new Prisma.Decimal(input.price) : null,
          triggerPrice: input.triggerPrice ? new Prisma.Decimal(input.triggerPrice) : null,
          stopLoss: new Prisma.Decimal(input.stopLoss),
          takeProfit: input.takeProfit ? new Prisma.Decimal(input.takeProfit) : null,
          status: 'REJECTED', rejectionReason: check.reason,
        },
      });
      throw new BadRequestException({ rejectedOrderId: rej.id, reason: check.reason });
    }

    const order = await this.prisma.order.create({
      data: {
        accountId: account.id, instrumentToken: input.instrumentToken, symbol: instrument.symbol,
        side: input.side, type: input.type, qty: input.qty,
        price: input.price ? new Prisma.Decimal(input.price) : null,
        triggerPrice: input.triggerPrice ? new Prisma.Decimal(input.triggerPrice) : null,
        stopLoss: new Prisma.Decimal(input.stopLoss),
        takeProfit: input.takeProfit ? new Prisma.Decimal(input.takeProfit) : null,
        status: input.type === 'MARKET' ? 'WORKING' : 'WORKING',
      },
    });

    if (input.type === 'MARKET') {
      await this.sim.fillMarket(order, referencePrice);
      const fresh = await this.prisma.order.findUnique({ where: { id: order.id } });
      return fresh;
    }
    return order;
  }

  async listForUser(userId: string, accountId?: string) {
    const where: any = { account: { userId } };
    if (accountId) where.accountId = accountId;
    return this.prisma.order.findMany({ where, take: 200, orderBy: { placedAt: 'desc' } });
  }

  async modify(userId: string, id: string, patch: { price?: number; triggerPrice?: number; qty?: number; stopLoss?: number; takeProfit?: number }) {
    const o = await this.prisma.order.findUnique({ where: { id }, include: { account: true } });
    if (!o) throw new NotFoundException();
    if (o.account.userId !== userId) throw new ForbiddenException();
    if (o.status !== 'WORKING') throw new BadRequestException('only working orders can be modified');
    if (o.modificationCount >= 5) throw new BadRequestException('max 5 modifications per order');
    return this.prisma.order.update({
      where: { id },
      data: {
        price: patch.price !== undefined ? new Prisma.Decimal(patch.price) : undefined,
        triggerPrice: patch.triggerPrice !== undefined ? new Prisma.Decimal(patch.triggerPrice) : undefined,
        qty: patch.qty,
        stopLoss: patch.stopLoss !== undefined ? new Prisma.Decimal(patch.stopLoss) : undefined,
        takeProfit: patch.takeProfit !== undefined ? new Prisma.Decimal(patch.takeProfit) : undefined,
        modificationCount: { increment: 1 },
      },
    });
  }

  async cancel(userId: string, id: string) {
    const o = await this.prisma.order.findUnique({ where: { id }, include: { account: true } });
    if (!o) throw new NotFoundException();
    if (o.account.userId !== userId) throw new ForbiddenException();
    if (o.status !== 'WORKING') throw new BadRequestException('only working orders can be cancelled');
    return this.prisma.order.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async closePosition(userId: string, positionId: string) {
    const p = await this.prisma.position.findUnique({ where: { id: positionId }, include: { account: true } });
    if (!p) throw new NotFoundException();
    if (p.account.userId !== userId) throw new ForbiddenException();
    if (p.status !== 'OPEN') throw new BadRequestException('position already closed');
    return this.sim.closePositionAtMarket(positionId);
  }

  async squareOffAccount(userId: string, accountId: string) {
    const a = await this.prisma.tradingAccount.findFirst({ where: { id: accountId, userId } });
    if (!a) throw new NotFoundException();
    return this.sim.squareOffAll(accountId);
  }

  async listAdmin(p: PaginationDto, status?: string) {
    const where = status ? { status: status as any } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({ where, take: p.limit, skip: p.offset, orderBy: { placedAt: 'desc' }, include: { account: { select: { userId: true } } } }),
      this.prisma.order.count({ where }),
    ]);
    return page(rows, total, p);
  }
}
