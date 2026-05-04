import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { DiscountType } from '@prisma/client';
import { CouponsService } from './coupons.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreateCouponDto {
  @IsString() code!: string;
  @IsOptional() @IsString() description?: string;
  @IsEnum(DiscountType) discountType!: DiscountType;
  @IsInt() @Min(1) amount!: number;
  @IsOptional() @IsInt() maxRedemptions?: number;
  @IsOptional() @Type(() => Date) validFrom?: Date;
  @IsOptional() @Type(() => Date) validUntil?: Date;
  @IsOptional() @IsArray() planCodes?: string[];
  @IsOptional() @IsBoolean() active?: boolean;
}

class UpdateCouponDto extends CreateCouponDto {
  @IsOptional() declare code: string;
  @IsOptional() declare discountType: DiscountType;
  @IsOptional() declare amount: number;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/coupons')
export class AdminCouponsController {
  constructor(private coupons: CouponsService) {}

  @Get() @RequirePermissions(PERMISSIONS.COUPONS_WRITE)
  list(@Query() p: PaginationDto) { return this.coupons.list(p); }

  @Get(':id') @RequirePermissions(PERMISSIONS.COUPONS_WRITE)
  byId(@Param('id') id: string) { return this.coupons.byId(id); }

  @Post() @Audit('coupons.create') @RequirePermissions(PERMISSIONS.COUPONS_WRITE)
  create(@Body() dto: CreateCouponDto) { return this.coupons.create(dto); }

  @Patch(':id') @Audit('coupons.update') @RequirePermissions(PERMISSIONS.COUPONS_WRITE)
  update(@Param('id') id: string, @Body() dto: UpdateCouponDto) { return this.coupons.update(id, dto); }

  @Delete(':id') @Audit('coupons.delete') @RequirePermissions(PERMISSIONS.COUPONS_WRITE)
  remove(@Param('id') id: string) { return this.coupons.remove(id); }
}
