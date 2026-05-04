import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ALL_PERMISSIONS } from '../../common/permissions';

/**
 * On startup:
 * - Ensures the SUPER_ADMIN role exists with all permissions.
 * - If BOOTSTRAP_ADMIN_EMAIL is set and that admin doesn't exist, creates it.
 *
 * Does NOT seed plans, rules, instruments, coupons, etc. — those are admin-managed.
 */
@Injectable()
export class BootstrapService implements OnApplicationBootstrap {
  private readonly log = new Logger(BootstrapService.name);

  constructor(private prisma: PrismaService) {}

  async onApplicationBootstrap() {
    await this.ensureSuperAdminRole();
    await this.ensureBootstrapAdmin();
  }

  private async ensureSuperAdminRole() {
    const existing = await this.prisma.adminRole.findUnique({ where: { code: 'SUPER_ADMIN' } });
    if (!existing) {
      await this.prisma.adminRole.create({
        data: { code: 'SUPER_ADMIN', name: 'Super Admin', permissions: ALL_PERMISSIONS, isSystem: true },
      });
      this.log.log('seeded SUPER_ADMIN role');
    } else if (JSON.stringify(existing.permissions.sort()) !== JSON.stringify([...ALL_PERMISSIONS].sort())) {
      // keep system role permissions in sync with code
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
}
