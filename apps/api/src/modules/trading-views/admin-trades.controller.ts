import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { TradingViewsService } from './trading-views.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/trades')
export class AdminTradesController {
  constructor(private v: TradingViewsService) {}

  @Get() @RequirePermissions(PERMISSIONS.TRADES_READ)
  list(@Query() p: PaginationDto) { return this.v.tradesAdmin(p); }
}
