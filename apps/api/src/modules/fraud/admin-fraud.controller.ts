import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { IsObject, IsOptional, IsString } from 'class-validator';
import { FraudService } from './fraud.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class RecomputeDto { @IsString() userId!: string; @IsOptional() @IsObject() signals?: any; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/fraud')
export class AdminFraudController {
  constructor(private f: FraudService) {}

  @Get() @RequirePermissions(PERMISSIONS.FRAUD_READ)
  dashboard() { return this.f.dashboard(); }

  @Get('risk') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  risk(@Query() p: PaginationDto, @Query('min') min?: string) {
    const m = Math.max(0, Number(min ?? 0) || 0);
    return this.f.listRisk(p, m);
  }

  @Get('ip-clusters') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  ipClusters(@Query() p: PaginationDto) { return this.f.listIpClusters(p); }

  @Get('ip-clusters/:id') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  ipCluster(@Param('id') id: string) { return this.f.ipClusterById(id); }

  @Get('device-clusters') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  deviceClusters(@Query() p: PaginationDto) { return this.f.listDeviceClusters(p); }

  @Get('device-clusters/:id') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  deviceCluster(@Param('id') id: string) { return this.f.deviceClusterById(id); }

  @Get('identity') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  identity(@Query() p: PaginationDto) { return this.f.identityOverlap(p); }

  @Post('recompute') @Audit('fraud.recompute') @RequirePermissions(PERMISSIONS.FRAUD_READ)
  recompute(@Body() dto: RecomputeDto) { return this.f.recompute(dto.userId, dto.signals); }
}
