import { Controller, Get, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private orders: OrdersService, private prisma: PrismaService) {}

  @Get() @RequirePermissions(PERMISSIONS.ORDERS_READ)
  list(@Query() p: PaginationDto, @Query('status') status?: string) { return this.orders.listAdmin(p, status); }

  @Get(':id') @RequirePermissions(PERMISSIONS.ORDERS_READ)
  async byId(@Param('id') id: string) {
    const o = await this.prisma.order.findUnique({
      where: { id },
      include: {
        account: { select: { id: true, user: { select: { email: true, name: true } }, plan: { select: { code: true, name: true } } } },
        trades: { orderBy: { executedAt: 'asc' } },
      },
    });
    if (!o) throw new NotFoundException();
    return o;
  }
}
