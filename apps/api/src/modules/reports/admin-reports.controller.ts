import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/reports')
export class AdminReportsController {
  constructor(private r: ReportsService) {}

  @Get() @RequirePermissions(PERMISSIONS.REPORTS_READ) overview() { return this.r.overview(); }

  @Get('revenue') @RequirePermissions(PERMISSIONS.REPORTS_READ)
  revenue(@Query('days') days?: string) { return this.r.revenue(Math.max(1, Number(days ?? 30) || 30)); }

  @Get('funnel') @RequirePermissions(PERMISSIONS.REPORTS_READ) funnel() { return this.r.funnel(); }

  @Get('liability') @RequirePermissions(PERMISSIONS.REPORTS_READ) liability() { return this.r.liability(); }

  @Get('pass-rates') @RequirePermissions(PERMISSIONS.REPORTS_READ) passRates() { return this.r.passRates(); }

  @Get('tds') @RequirePermissions(PERMISSIONS.REPORTS_READ)
  tds(@Query('days') days?: string) { return this.r.tdsAdmin(Math.max(1, Number(days ?? 365) || 365)); }
}
