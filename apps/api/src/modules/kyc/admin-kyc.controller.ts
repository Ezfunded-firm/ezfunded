import { Body, Controller, Get, NotFoundException, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { Request } from 'express';
import { KycService } from './kyc.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class ReviewDto {
  @IsIn(['APPROVED', 'REJECTED']) decision!: 'APPROVED' | 'REJECTED';
  @IsOptional() @IsString() reason?: string;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/kyc')
export class AdminKycController {
  constructor(private kyc: KycService, private prisma: PrismaService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.KYC_REVIEW)
  list(@Query() p: PaginationDto, @Query('status') status?: string) {
    return this.kyc.listForAdmin(p, status);
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.KYC_REVIEW)
  async byId(@Param('id') id: string) {
    const rec = await this.prisma.kycRecord.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, name: true, status: true } }, bank: true },
    });
    if (!rec) throw new NotFoundException();
    return rec;
  }

  @Post(':id/review')
  @RequirePermissions(PERMISSIONS.KYC_REVIEW)
  @Audit('kyc.review')
  review(@Param('id') id: string, @Body() dto: ReviewDto, @Req() req: Request) {
    return this.kyc.review(id, dto.decision, dto.reason, (req as any).admin.id);
  }
}
