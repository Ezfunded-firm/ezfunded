import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { PayoutStatus } from '@prisma/client';
import { Request } from 'express';
import { PayoutsService } from './payouts.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class RejectDto { @IsString() reason!: string; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/payouts')
export class AdminPayoutsController {
  constructor(private p: PayoutsService) {}

  @Get() @RequirePermissions(PERMISSIONS.PAYOUTS_REVIEW)
  list(@Query() pg: PaginationDto, @Query('status') status?: PayoutStatus) { return this.p.listAdmin(pg, status); }

  @Get(':id') @RequirePermissions(PERMISSIONS.PAYOUTS_REVIEW)
  byId(@Param('id') id: string) { return this.p.byIdAdmin(id); }

  @Post(':id/approve') @Audit('payouts.approve') @RequirePermissions(PERMISSIONS.PAYOUTS_REVIEW)
  approve(@Param('id') id: string, @Req() r: Request) { return this.p.approve(id, (r as any).admin.id); }

  @Post(':id/reject') @Audit('payouts.reject') @RequirePermissions(PERMISSIONS.PAYOUTS_REVIEW)
  reject(@Param('id') id: string, @Body() dto: RejectDto, @Req() r: Request) { return this.p.reject(id, dto.reason, (r as any).admin.id); }

  @Post(':id/pay') @Audit('payouts.pay') @RequirePermissions(PERMISSIONS.PAYOUTS_REVIEW)
  pay(@Param('id') id: string) { return this.p.pay(id); }
}
