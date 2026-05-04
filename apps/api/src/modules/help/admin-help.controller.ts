import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { HelpService } from './help.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreateDto {
  @IsString() slug!: string;
  @IsString() title!: string;
  @IsString() body!: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsBoolean() published?: boolean;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/help')
export class AdminHelpController {
  constructor(private h: HelpService) {}

  @Get() @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  list(@Query() p: PaginationDto) { return this.h.listAll(p); }

  @Get(':id') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  byId(@Param('id') id: string) { return this.h.byId(id); }

  @Post() @Audit('help.create') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  create(@Body() dto: CreateDto) { return this.h.create(dto); }

  @Patch(':id') @Audit('help.update') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  update(@Param('id') id: string, @Body() dto: CreateDto) { return this.h.update(id, dto); }

  @Delete(':id') @Audit('help.delete') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  remove(@Param('id') id: string) { return this.h.remove(id); }
}
