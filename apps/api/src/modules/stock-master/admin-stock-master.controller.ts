import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { StockMasterService } from './stock-master.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { Audit } from '../../common/audit.interceptor';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/stock-master')
export class AdminStockMasterController {
  constructor(private sm: StockMasterService) {}

  @Get('status') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  async status() {
    return { syncing: this.sm.isSyncing(), lastSync: await this.sm.lastSync() };
  }

  @Post('sync') @Audit('stock-master.sync') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  sync() { return this.sm.sync(); }

  @Post('seed-indices') @Audit('stock-master.seed-indices') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  async seedIndices() { await this.sm.seedIndices(); return { ok: true }; }

  @Post('apply-default-whitelist') @Audit('stock-master.apply-default-whitelist') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  applyDefaultWhitelist() { return this.sm.applyDefaultWhitelist(); }
}
