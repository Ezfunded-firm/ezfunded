import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto, page } from '../../common/pagination.dto';

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/audit')
export class AdminAuditController {
  constructor(private prisma: PrismaService) {}

  @Get() @RequirePermissions(PERMISSIONS.AUDIT_READ)
  async list(@Query() p: PaginationDto, @Query('action') action?: string, @Query('actorId') actorId?: string) {
    const where: any = {};
    if (action) where.action = { contains: action };
    if (actorId) where.actorId = actorId;
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({ where, take: p.limit, skip: p.offset, orderBy: { at: 'desc' } }),
      this.prisma.auditLog.count({ where }),
    ]);
    return page(rows, total, p);
  }
}
