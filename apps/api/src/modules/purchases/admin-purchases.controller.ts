import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PurchasesService } from './purchases.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/purchases')
export class AdminPurchasesController {
  constructor(private p: PurchasesService) {}

  @Get() @RequirePermissions(PERMISSIONS.REPORTS_READ)
  list(@Query() pg: PaginationDto, @Query('status') status?: string) {
    return this.p.listAdmin(pg, status);
  }
}
