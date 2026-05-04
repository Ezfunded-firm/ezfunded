import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AccountStatus } from '@prisma/client';
import { AccountsService } from './accounts.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class StatusDto { @IsEnum(AccountStatus) status!: AccountStatus; @IsOptional() @IsString() reason?: string; }
class BreachDto { @IsString() reason!: string; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/accounts')
export class AdminAccountsController {
  constructor(private a: AccountsService) {}

  @Get() @RequirePermissions(PERMISSIONS.USERS_READ)
  list(@Query() p: PaginationDto, @Query('status') status?: AccountStatus) { return this.a.listAdmin(p, { status }); }

  @Get(':id') @RequirePermissions(PERMISSIONS.USERS_READ)
  byId(@Param('id') id: string) { return this.a.byIdAdmin(id); }

  @Patch(':id/status') @Audit('accounts.status') @RequirePermissions(PERMISSIONS.ACCOUNTS_WRITE)
  setStatus(@Param('id') id: string, @Body() dto: StatusDto) { return this.a.setStatus(id, dto.status, dto.reason); }

  @Post(':id/breach') @Audit('accounts.breach') @RequirePermissions(PERMISSIONS.ACCOUNTS_WRITE)
  breach(@Param('id') id: string, @Body() dto: BreachDto) { return this.a.breach(id, dto.reason); }
}
