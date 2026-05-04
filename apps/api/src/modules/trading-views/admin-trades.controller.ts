import { Controller, Get, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { TradingViewsService } from './trading-views.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/trades')
export class AdminTradesController {
  constructor(private v: TradingViewsService, private prisma: PrismaService) {}

  @Get() @RequirePermissions(PERMISSIONS.TRADES_READ)
  list(@Query() p: PaginationDto) { return this.v.tradesAdmin(p); }

  @Get(':id') @RequirePermissions(PERMISSIONS.TRADES_READ)
  async byId(@Param('id') id: string) {
    const t = await this.prisma.trade.findUnique({
      where: { id },
      include: {
        account: { select: { id: true, user: { select: { email: true } }, plan: { select: { name: true } } } },
        order: true,
      },
    });
    if (!t) throw new NotFoundException();
    return t;
  }
}
