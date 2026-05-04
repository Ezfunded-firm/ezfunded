import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { RiskEngineService } from './risk-engine.service';

/**
 * Periodic breach detection.
 *
 * Gap identified during the capitalcurv audit: `RiskEngineService.checkBreach` exists
 * but was never called automatically — meaning a trader could blow past max-DD without
 * the platform reacting until an admin manually triggered it. This monitor closes that
 * loop: every minute it scans every ACTIVE account, recomputes DD, and if the breach
 * threshold is crossed it flips status to BREACHED, records the reason, snapshots an
 * AccountStateLog row, and emits an in-app notification.
 *
 * The scan is keyed on account.status='ACTIVE' so closed/breached accounts are skipped.
 */
@Injectable()
export class BreachMonitorService {
  private readonly log = new Logger(BreachMonitorService.name);
  private running = false;

  constructor(private prisma: PrismaService, private risk: RiskEngineService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async tick() {
    if (this.running) return; // skip if previous run is still in flight
    this.running = true;
    try {
      const accounts = await this.prisma.tradingAccount.findMany({
        where: { status: 'ACTIVE' },
        include: { plan: true },
      });
      let breached = 0;
      for (const a of accounts) {
        try {
          const r = await this.risk.checkBreach(a, a.plan);
          if (!r.breach) continue;
          await this.markBreached(a.id, r.reason ?? 'risk breach');
          breached++;
        } catch (e) {
          this.log.warn(`breach check ${a.id}: ${(e as Error).message}`);
        }
      }
      if (breached > 0) this.log.log(`breach monitor flipped ${breached} accounts`);
    } finally {
      this.running = false;
    }
  }

  /** Idempotent breach flip: status → BREACHED, audit log + user notification. */
  private async markBreached(accountId: string, reason: string) {
    await this.prisma.$transaction(async (tx) => {
      const acc = await tx.tradingAccount.findUnique({ where: { id: accountId } });
      if (!acc || acc.status !== 'ACTIVE') return; // already handled
      await tx.tradingAccount.update({
        where: { id: accountId },
        data: { status: 'BREACHED', breachedAt: new Date(), breachReason: reason },
      });
      await tx.accountStateLog.create({
        data: {
          accountId,
          equity: acc.equityInr,
          ddUsedPct: acc.maxDdUsedPct,
          dailyDdPct: acc.dailyDdUsedPct,
          trigger: `BREACH: ${reason}`,
        },
      });
      await tx.notification.create({
        data: {
          userId: acc.userId,
          category: 'ACCOUNT',
          title: 'Account breached',
          body: `Your account hit a risk limit: ${reason}. Trading is now disabled.`,
          data: { accountId, reason },
        },
      });
    });
    this.log.warn(`account ${accountId} BREACHED: ${reason}`);
  }
}
