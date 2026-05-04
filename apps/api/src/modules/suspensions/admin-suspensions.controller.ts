import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { SuspensionSeverity, SuspensionStatus } from '@prisma/client';
import { Request } from 'express';
import { SuspensionsService } from './suspensions.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreateDto {
  @IsString() userId!: string;
  @IsString() reason!: string;
  @IsEnum(SuspensionSeverity) severity!: SuspensionSeverity;
  @IsOptional() @IsObject() evidence?: any;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/suspensions')
export class AdminSuspensionsController {
  constructor(private s: SuspensionsService) {}

  @Get() @RequirePermissions(PERMISSIONS.SUSPENSIONS_WRITE)
  list(@Query() p: PaginationDto, @Query('status') status?: SuspensionStatus) { return this.s.list(p, status); }

  @Get(':id') @RequirePermissions(PERMISSIONS.SUSPENSIONS_WRITE)
  byId(@Param('id') id: string) { return this.s.byId(id); }

  @Post() @Audit('suspensions.create') @RequirePermissions(PERMISSIONS.SUSPENSIONS_WRITE)
  create(@Body() dto: CreateDto, @Req() r: Request) { return this.s.create({ ...dto, decidedById: (r as any).admin.id }); }

  @Post(':id/lift') @Audit('suspensions.lift') @RequirePermissions(PERMISSIONS.SUSPENSIONS_WRITE)
  lift(@Param('id') id: string, @Req() r: Request) { return this.s.lift(id, (r as any).admin.id); }

  @Delete(':id') @Audit('suspensions.delete') @RequirePermissions(PERMISSIONS.SUSPENSIONS_WRITE)
  remove(@Param('id') id: string) { return this.s.remove(id); }
}
