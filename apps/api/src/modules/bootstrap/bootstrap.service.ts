import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ALL_PERMISSIONS } from '../../common/permissions';
import { StockMasterService } from '../stock-master/stock-master.service';
import { DEFAULT_PLANS, DEFAULT_RULES } from './seed-data';

/**
 * On startup:
 * - Ensures SUPER_ADMIN role exists with all permissions.
 * - Creates BOOTSTRAP_ADMIN_EMAIL super-admin if missing.
 * - Seeds the default RuleSet ("default", v1) and the 4 plans on first boot.
 *   These are admin-editable afterwards. We never overwrite existing rows.
 * - Triggers a stock-master sync if the Instrument table is empty.
 */
@Injectable()
export class BootstrapService implements OnApplicationBootstrap {
  private readonly log = new Logger(BootstrapService.name);

  constructor(private prisma: PrismaService, private stockMaster: StockMasterService) {}

  async onApplicationBootstrap() {
    await this.ensureSuperAdminRole();
    await this.ensureBootstrapAdmin();
    const ruleSetId = await this.ensureDefaultRuleSet();
    await this.ensureDefaultPlans(ruleSetId);
    this.stockMaster.ensureSeeded().catch((e) => this.log.error(`stock master seed: ${(e as Error).message}`));
  }

  private async ensureSuperAdminRole() {
    const existing = await this.prisma.adminRole.findUnique({ where: { code: 'SUPER_ADMIN' } });
    if (!existing) {
      await this.prisma.adminRole.create({
        data: { code: 'SUPER_ADMIN', name: 'Super Admin', permissions: ALL_PERMISSIONS, isSystem: true },
      });
      this.log.log('seeded SUPER_ADMIN role');
    } else if (JSON.stringify(existing.permissions.sort()) !== JSON.stringify([...ALL_PERMISSIONS].sort())) {
      await this.prisma.adminRole.update({ where: { id: existing.id }, data: { permissions: ALL_PERMISSIONS } });
    }
  }

  private async ensureBootstrapAdmin() {
    const email = (process.env.BOOTSTRAP_ADMIN_EMAIL ?? '').toLowerCase().trim();
    if (!email) return;
    const existing = await this.prisma.adminUser.findUnique({ where: { email } });
    if (existing) return;
    const role = await this.prisma.adminRole.findUnique({ where: { code: 'SUPER_ADMIN' } });
    if (!role) return;
    await this.prisma.adminUser.create({
      data: { email, name: process.env.BOOTSTRAP_ADMIN_NAME ?? null, roleId: role.id, active: true },
    });
    this.log.log(`bootstrapped super-admin ${email}`);
  }

  /** Create the "default" RuleSet v1 if no RuleSet exists. Returns the active rule-set id. */
  private async ensureDefaultRuleSet(): Promise<string | null> {
    const existing = await this.prisma.ruleSet.findFirst({ where: { name: 'default' } });
    if (existing) {
      // ensure at least one is active
      if (!existing.active) {
        await this.prisma.ruleSet.update({ where: { id: existing.id }, data: { active: true } });
      }
      return existing.id;
    }
    const created = await this.prisma.ruleSet.create({
      data: { name: 'default', version: 1, active: true, rules: DEFAULT_RULES as any },
    });
    this.log.log(`seeded default RuleSet (id=${created.id})`);
    return created.id;
  }

  /** Insert any default plan that doesn't already exist by code. Never updates existing. */
  private async ensureDefaultPlans(ruleSetId: string | null) {
    let added = 0;
    for (const p of DEFAULT_PLANS) {
      const exists = await this.prisma.plan.findUnique({ where: { code: p.code } });
      if (exists) continue;
      await this.prisma.plan.create({
        data: {
          code: p.code, name: p.name, description: p.description,
          feeInr: p.feeInr, gstPct: 18,
          accountSizeInr: BigInt(p.accountSizeInr),
          steps: p.steps, splitPctTrader: p.splitPctTrader,
          features: p.features as any,
          sortOrder: p.sortOrder, active: true,
          ruleSetId: ruleSetId,
        },
      });
      added++;
    }
    if (added > 0) this.log.log(`seeded ${added} default plans`);
  }
}
