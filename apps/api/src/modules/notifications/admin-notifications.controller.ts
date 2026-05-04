import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { NotificationCategory } from '@prisma/client';
import { NotificationsService } from './notifications.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { Audit } from '../../common/audit.interceptor';

class BroadcastDto {
  @IsArray() userIds!: string[];
  @IsEnum(NotificationCategory) category!: NotificationCategory;
  @IsString() title!: string;
  @IsOptional() @IsString() body?: string;
}

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/notifications')
export class AdminNotificationsController {
  constructor(private n: NotificationsService) {}

  @Post('broadcast') @Audit('notifications.broadcast') @RequirePermissions(PERMISSIONS.ANNOUNCEMENTS_WRITE)
  broadcast(@Body() dto: BroadcastDto) { return this.n.broadcast(dto.userIds, dto.category, dto.title, dto.body); }
}
