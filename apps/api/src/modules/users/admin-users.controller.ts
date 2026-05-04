import { Body, Controller, Get, NotFoundException, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { UserStatus } from '@prisma/client';
import { Request } from 'express';
import { UsersService } from './users.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Audit } from '../../common/audit.interceptor';

class SetStatusDto {
  @IsEnum(UserStatus) status!: UserStatus;
  @IsOptional() @IsString() reason?: string;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private users: UsersService, private prisma: PrismaService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.USERS_READ)
  list(@Query() p: PaginationDto, @Query('status') status?: UserStatus) {
    return this.users.list(p, { status });
  }

  @Get(':id')
  @RequirePermissions(PERMISSIONS.USERS_READ)
  async detail(@Param('id') id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true, kyc: true, mfa: { select: { enabledAt: true } },
        sessions: { take: 10, orderBy: { createdAt: 'desc' } },
        accounts: { include: { plan: { select: { code: true, name: true } } } },
        purchases: { take: 10, orderBy: { createdAt: 'desc' } },
        payouts: { take: 10, orderBy: { requestedAt: 'desc' } },
        suspensions: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!user) throw new NotFoundException();
    return user;
  }

  @Patch(':id/status')
  @RequirePermissions(PERMISSIONS.USERS_WRITE)
  @Audit('users.status')
  setStatus(@Param('id') id: string, @Body() dto: SetStatusDto, @Req() req: Request) {
    return this.users.setStatus(id, dto.status, dto.reason, (req as any).admin.id);
  }
}
