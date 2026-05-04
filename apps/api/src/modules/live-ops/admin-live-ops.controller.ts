import { Controller, Get, UseGuards } from '@nestjs/common';
import { LiveOpsService } from './live-ops.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/live')
export class AdminLiveOpsController {
  constructor(private l: LiveOpsService) {}

  @Get() @RequirePermissions(PERMISSIONS.REPORTS_READ) ops() { return this.l.opsDashboard(); }
  @Get('activity') @RequirePermissions(PERMISSIONS.ORDERS_READ) activity() { return this.l.activity(); }
  @Get('feed') @RequirePermissions(PERMISSIONS.REPORTS_READ) feed() { return this.l.feedHealth(); }
  @Get('circuit-breakers') @RequirePermissions(PERMISSIONS.REPORTS_READ) breakers() { return this.l.circuitBreakers(); }
}
