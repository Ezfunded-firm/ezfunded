import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { Request } from 'express';
import { AnnouncementsService } from './announcements.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreateDto {
  @IsString() title!: string;
  @IsString() body!: string;
  @IsOptional() @IsString() audience?: string;
  @IsOptional() @IsString() bannerStyle?: string;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @Type(() => Date) startsAt?: Date;
  @IsOptional() @Type(() => Date) endsAt?: Date;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/announcements')
export class AdminAnnouncementsController {
  constructor(private a: AnnouncementsService) {}

  @Get() @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  list(@Query() p: PaginationDto) { return this.a.list(p); }

  @Get(':id') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  byId(@Param('id') id: string) { return this.a.byId(id); }

  @Post() @Audit('announcements.create') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  create(@Body() dto: CreateDto, @Req() r: Request) { return this.a.create(dto, (r as any).admin.id); }

  @Patch(':id') @Audit('announcements.update') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  update(@Param('id') id: string, @Body() dto: CreateDto) { return this.a.update(id, dto); }

  @Delete(':id') @Audit('announcements.delete') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  remove(@Param('id') id: string) { return this.a.remove(id); }
}
