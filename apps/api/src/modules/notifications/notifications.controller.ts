import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsBoolean, IsEnum, IsString } from 'class-validator';
import { NotificationCategory } from '@prisma/client';
import { Request } from 'express';
import { NotificationsService } from './notifications.service';

class PrefDto {
  @IsEnum(NotificationCategory) category!: NotificationCategory;
  @IsString() channel!: string;
  @IsBoolean() enabled!: boolean;
}

@UseGuards(AuthGuard('jwt'))
@Controller('notifications')
export class NotificationsController {
  constructor(private n: NotificationsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request, @Query('unread') unread?: string) { return this.n.list(this.uid(r), unread === 'true'); }
  @Get('unread-count') count(@Req() r: Request) { return this.n.unreadCount(this.uid(r)).then((c) => ({ count: c })); }
  @Patch(':id/read') read(@Req() r: Request, @Param('id') id: string) { return this.n.markRead(this.uid(r), id); }
  @Post('read-all') readAll(@Req() r: Request) { return this.n.markAllRead(this.uid(r)); }

  @Get('prefs') prefs(@Req() r: Request) { return this.n.prefs(this.uid(r)); }
  @Post('prefs') setPref(@Req() r: Request, @Body() d: PrefDto) { return this.n.setPref(this.uid(r), d.category, d.channel, d.enabled); }
}
