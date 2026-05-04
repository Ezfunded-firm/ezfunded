import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private orders: OrdersService) {}

  @Get() @RequirePermissions(PERMISSIONS.ORDERS_READ)
  list(@Query() p: PaginationDto, @Query('status') status?: string) { return this.orders.listAdmin(p, status); }
}
