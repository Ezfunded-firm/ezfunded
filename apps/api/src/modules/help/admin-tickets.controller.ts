import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsString } from 'class-validator';
import { TicketStatus } from '@prisma/client';
import { Request } from 'express';
import { TicketsService } from './tickets.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class ReplyDto { @IsString() body!: string; }
class StatusDto { @IsEnum(TicketStatus) status!: TicketStatus; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/tickets')
export class AdminTicketsController {
  constructor(private t: TicketsService) {}

  @Get() @RequirePermissions(PERMISSIONS.TICKETS_WRITE)
  list(@Query() p: PaginationDto, @Query('status') status?: TicketStatus) { return this.t.listAdmin(p, status); }

  @Post(':id/reply') @Audit('tickets.reply') @RequirePermissions(PERMISSIONS.TICKETS_WRITE)
  reply(@Param('id') id: string, @Body() dto: ReplyDto, @Req() r: Request) { return this.t.adminReply((r as any).admin.id, id, dto.body); }

  @Patch(':id/status') @Audit('tickets.status') @RequirePermissions(PERMISSIONS.TICKETS_WRITE)
  setStatus(@Param('id') id: string, @Body() dto: StatusDto) { return this.t.setStatus(id, dto.status); }
}
