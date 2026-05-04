import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';
import { Request } from 'express';
import { SystemService } from './system.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { Audit } from '../../common/audit.interceptor';

class ConfigDto { @IsString() key!: string; value!: any; }
class FlagDto {
  @IsString() key!: string;
  @IsBoolean() enabled!: boolean;
  @IsOptional() @IsString() audience?: string;
  @IsOptional() @IsObject() meta?: any;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/system')
export class AdminSystemController {
  constructor(private s: SystemService) {}

  @Get('config') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  listConfig() { return this.s.listConfig(); }

  @Get('config/:key') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  getConfig(@Param('key') key: string) { return this.s.getConfig(key); }

  @Post('config') @Audit('system.config.set') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  setConfig(@Body() dto: ConfigDto, @Req() r: Request) { return this.s.setConfig(dto.key, dto.value, (r as any).admin.id); }

  @Delete('config/:key') @Audit('system.config.delete') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  removeConfig(@Param('key') key: string) { return this.s.removeConfig(key); }

  @Get('flags') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  listFlags() { return this.s.listFlags(); }

  @Post('flags') @Audit('system.flag.set') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  setFlag(@Body() dto: FlagDto) { return this.s.setFlag(dto.key, dto.enabled, dto.audience ?? 'ALL', dto.meta); }

  @Delete('flags/:key') @Audit('system.flag.delete') @RequirePermissions(PERMISSIONS.SYSTEM_WRITE)
  removeFlag(@Param('key') key: string) { return this.s.removeFlag(key); }
}
