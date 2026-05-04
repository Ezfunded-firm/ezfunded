import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Order, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SmartApiService, } from '../tick-gateway/smartapi.service';
import { TickStateService, } from '../tick-gateway/tick-state.service';
import { OrdersFanoutGateway } from './orders.gateway';

@Injectable()
export class SimulatorService implements OnModuleInit {
  private readonly log = new Logger(SimulatorService.name);

  constructor(
    private prisma: PrismaService,
    private smart: SmartApiService,
    private state: TickStateService,
    private fanout: OrdersFanoutGateway,
  ) {}

  onModuleInit() {
    this.smart.onTick(async (t) => { await this.processTick(t.token, t.ltp); });
  }

  /** Match working LIMIT/SL orders on this instrument against the latest tick. */
  async processTick(token: string, ltp: number) {
    const orders = await this.prisma.order.findMany({
      where: { instrumentToken: token, status: 'WORKING', type: { in: ['LIMIT', 'SL', 'SL_M'] } },
      take: 100,
    });
    for (const o of orders) {
      try { await this.maybeFill(o, ltp); }
      catch (e) { this.log.error(`fill error ${o.id}: ${(e as Error).message}`); }
    }
    // Stop-loss / take-profit on open positions
    const positions = await this.prisma.position.findMany({
      where: { instrumentToken: token, status: 'OPEN' },
      take: 200,
    });
    for (const p of positions) {
      const breach = (p.side === 'BUY' && p.stopLoss && ltp <= Number(p.stopLoss)) ||
                     (p.side === 'SELL' && p.stopLoss && ltp >= Number(p.stopLoss));
      const tp = (p.side === 'BUY' && p.takeProfit && ltp >= Number(p.takeProfit)) ||
                 (p.side === 'SELL' && p.takeProfit && ltp <= Number(p.takeProfit));
      if (breach || tp) {
        await this.closePosition(p.id, ltp, breach ? 'SL' : 'TP');
      }
    }
  }

  /** Immediately match a market order. */
  async fillMarket(order: Order, ltp: number) { return this.fillOrder(order, ltp, 'MARKET'); }

  private shouldFill(o: Order, ltp: number): boolean {
    if (o.type === 'LIMIT') {
      if (o.side === 'BUY') return o.price !== null && ltp <= Number(o.price);
      return o.price !== null && ltp >= Number(o.price);
    }
    if (o.type === 'SL' || o.type === 'SL_M') {
      if (!o.triggerPrice) return false;
      if (o.side === 'BUY') return ltp >= Number(o.triggerPrice);
      return ltp <= Number(o.triggerPrice);
    }
    return false;
  }

  private async maybeFill(o: Order, ltp: number) {
    if (this.shouldFill(o, ltp)) await this.fillOrder(o, ltp, 'TRIGGER');
  }

  private async fillOrder(o: Order, ltp: number, mode: string) {
    const slipBps = Math.round((Math.random() * 5)); // 0–5 bps
    const direction = o.side === 'BUY' ? 1 : -1;
    const fillPrice = ltp * (1 + (slipBps / 10000) * direction);

    return this.prisma.$transaction(async (tx) => {
      const filled = await tx.order.update({
        where: { id: o.id },
        data: { status: 'FILLED', filledAt: new Date(), filledPrice: new Prisma.Decimal(fillPrice.toFixed(2)), filledQty: o.qty, slippageBps: slipBps },
      });
      const trade = await tx.trade.create({
        data: {
          accountId: o.accountId, orderId: o.id,
          instrumentToken: o.instrumentToken, symbol: o.symbol,
          side: o.side, qty: o.qty,
          price: new Prisma.Decimal(fillPrice.toFixed(2)),
          slippageBps: slipBps, latencyMs: 0,
        },
      });

      // upsert position (no hedge → net per symbol)
      const existing = await tx.position.findFirst({
        where: { accountId: o.accountId, instrumentToken: o.instrumentToken, status: 'OPEN' },
      });
      if (!existing) {
        await tx.position.create({
          data: {
            accountId: o.accountId, instrumentToken: o.instrumentToken, symbol: o.symbol,
            side: o.side, qty: o.qty, avgPrice: new Prisma.Decimal(fillPrice.toFixed(2)),
            stopLoss: o.stopLoss, takeProfit: o.takeProfit ?? null,
          },
        });
      } else if (existing.side === o.side) {
        const newQty = existing.qty + o.qty;
        const newAvg = (Number(existing.avgPrice) * existing.qty + fillPrice * o.qty) / newQty;
        await tx.position.update({ where: { id: existing.id }, data: { qty: newQty, avgPrice: new Prisma.Decimal(newAvg.toFixed(2)) } });
      } else {
        // opposite side reduces / closes
        if (o.qty >= existing.qty) {
          const pnl = (fillPrice - Number(existing.avgPrice)) * existing.qty * (existing.side === 'BUY' ? 1 : -1);
          await tx.position.update({
            where: { id: existing.id },
            data: { status: 'CLOSED', closedAt: new Date(), qty: 0, realizedPnl: new Prisma.Decimal(pnl.toFixed(2)) },
          });
          await tx.trade.update({ where: { id: trade.id }, data: { pnl: new Prisma.Decimal(pnl.toFixed(2)) } });
          await this.applyPnlToAccount(tx, o.accountId, pnl);
        } else {
          const pnl = (fillPrice - Number(existing.avgPrice)) * o.qty * (existing.side === 'BUY' ? 1 : -1);
          await tx.position.update({ where: { id: existing.id }, data: { qty: existing.qty - o.qty } });
          await tx.trade.update({ where: { id: trade.id }, data: { pnl: new Prisma.Decimal(pnl.toFixed(2)) } });
          await this.applyPnlToAccount(tx, o.accountId, pnl);
        }
      }

      this.fanout.emitFill(o.accountId, filled, trade);
      return { filled, trade };
    });
  }

  /** Close all open positions for an account (panic / square-off-all). */
  async squareOffAll(accountId: string) {
    const positions = await this.prisma.position.findMany({ where: { accountId, status: 'OPEN' } });
    const results = [];
    for (const p of positions) {
      try { results.push(await this.closePositionAtMarket(p.id)); }
      catch (e) { results.push({ positionId: p.id, error: (e as Error).message }); }
    }
    return { closed: results.length, results };
  }

  async closePositionAtMarket(positionId: string) {
    const p = await this.prisma.position.findUnique({ where: { id: positionId } });
    if (!p) throw new Error('position not found');
    const t = await this.state.getLatest(p.instrumentToken);
    if (!t?.ltp) throw new Error('no live price');
    return this.closePosition(positionId, t.ltp, 'MANUAL');
  }

  async closePosition(positionId: string, exitPrice: number, trigger: string) {
    return this.prisma.$transaction(async (tx) => {
      const p = await tx.position.findUnique({ where: { id: positionId } });
      if (!p || p.status !== 'OPEN') return null;
      const pnl = (exitPrice - Number(p.avgPrice)) * p.qty * (p.side === 'BUY' ? 1 : -1);
      // synth order + trade for audit
      const o = await tx.order.create({
        data: {
          accountId: p.accountId, instrumentToken: p.instrumentToken, symbol: p.symbol,
          side: p.side === 'BUY' ? 'SELL' : 'BUY', type: 'MARKET', qty: p.qty,
          stopLoss: new Prisma.Decimal(0), status: 'FILLED', filledAt: new Date(),
          filledPrice: new Prisma.Decimal(exitPrice.toFixed(2)), filledQty: p.qty,
          rejectionReason: null,
        },
      });
      await tx.trade.create({
        data: {
          accountId: p.accountId, orderId: o.id, instrumentToken: p.instrumentToken,
          symbol: p.symbol, side: o.side, qty: p.qty,
          price: new Prisma.Decimal(exitPrice.toFixed(2)),
          pnl: new Prisma.Decimal(pnl.toFixed(2)),
        },
      });
      await tx.position.update({
        where: { id: positionId },
        data: { status: 'CLOSED', closedAt: new Date(), qty: 0, realizedPnl: new Prisma.Decimal(pnl.toFixed(2)) },
      });
      await this.applyPnlToAccount(tx, p.accountId, pnl);
      this.fanout.emitPositionClosed(p.accountId, positionId, trigger, pnl);
      return { positionId, pnl };
    });
  }

  private async applyPnlToAccount(tx: Prisma.TransactionClient, accountId: string, pnlDelta: number) {
    const a = await tx.tradingAccount.findUnique({ where: { id: accountId } });
    if (!a) return;
    const newEq = Number(a.equityInr) + pnlDelta;
    const newPeak = Math.max(Number(a.peakEquityInr), newEq);
    const dd = newPeak > 0 ? ((newPeak - newEq) / newPeak) * 100 : 0;
    const dailyAdd = pnlDelta < 0 ? Math.abs(pnlDelta) / Number(a.balanceInr) * 100 : 0;
    await tx.tradingAccount.update({
      where: { id: accountId },
      data: {
        equityInr: new Prisma.Decimal(newEq.toFixed(2)),
        peakEquityInr: new Prisma.Decimal(newPeak.toFixed(2)),
        maxDdUsedPct: new Prisma.Decimal(Math.max(Number(a.maxDdUsedPct), dd).toFixed(3)),
        dailyDdUsedPct: new Prisma.Decimal((Number(a.dailyDdUsedPct) + dailyAdd).toFixed(3)),
        totalProfit: new Prisma.Decimal((Number(a.totalProfit) + pnlDelta).toFixed(2)),
      },
    });
    await tx.accountStateLog.create({ data: { accountId, equity: new Prisma.Decimal(newEq.toFixed(2)), ddUsedPct: new Prisma.Decimal(dd.toFixed(3)), dailyDdPct: a.dailyDdUsedPct, trigger: 'TRADE' } });
  }
}
