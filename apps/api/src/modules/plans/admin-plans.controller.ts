import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString, Length, Min } from 'class-validator';
import { PlansService } from './plans.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreatePlanDto {
  @IsString() @Length(2, 32) code!: string;
  @IsString() name!: string;
  @IsOptional() @IsString() description?: string;
  @IsInt() @Min(1) feeInr!: number;
  @IsOptional() @IsInt() gstPct?: number;
  @IsInt() @Min(1) accountSizeInr!: number;
  @IsInt() @Min(1) steps!: number;
  @IsInt() @Min(0) splitPctTrader!: number;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsInt() sortOrder?: number;
  @IsOptional() @IsArray() features?: any[];
  @IsOptional() @IsString() ruleSetId?: string;
}

class UpdatePlanDto extends CreatePlanDto {
  @IsOptional() declare code: string;
  @IsOptional() declare name: string;
  @IsOptional() declare feeInr: number;
  @IsOptional() declare accountSizeInr: number;
  @IsOptional() declare steps: number;
  @IsOptional() declare splitPctTrader: number;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/plans')
export class AdminPlansController {
  constructor(private plans: PlansService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.PLANS_WRITE)
  list(@Query() p: PaginationDto) { return this.plans.listAll(p); }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.PLANS_WRITE)
  byId(@Param('id') id: string) { return this.plans.byId(id); }

  @Post() @Audit('plans.create')
  @RequirePermissions(PERMISSIONS.PLANS_WRITE)
  create(@Body() dto: CreatePlanDto) { return this.plans.create(dto); }

  @Patch(':id') @Audit('plans.update')
  @RequirePermissions(PERMISSIONS.PLANS_WRITE)
  update(@Param('id') id: string, @Body() dto: UpdatePlanDto) { return this.plans.update(id, dto); }

  @Delete(':id') @Audit('plans.delete')
  @RequirePermissions(PERMISSIONS.PLANS_WRITE)
  remove(@Param('id') id: string) { return this.plans.remove(id); }
}
