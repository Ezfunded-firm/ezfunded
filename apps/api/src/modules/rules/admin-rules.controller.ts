import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsObject, IsString } from 'class-validator';
import { Request } from 'express';
import { RulesService } from './rules.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { Audit } from '../../common/audit.interceptor';

class CreateRuleSetDto { @IsString() name!: string; @IsObject() rules!: Record<string, any>; }
class UpdateRuleSetDto { @IsObject() rules!: Record<string, any>; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/rules')
export class AdminRulesController {
  constructor(private rules: RulesService) {}

  @Get() @RequirePermissions(PERMISSIONS.RULES_WRITE)
  list() { return this.rules.list(); }

  @Get(':id') @RequirePermissions(PERMISSIONS.RULES_WRITE)
  byId(@Param('id') id: string) { return this.rules.byId(id); }

  @Post() @Audit('rules.create') @RequirePermissions(PERMISSIONS.RULES_WRITE)
  create(@Body() dto: CreateRuleSetDto, @Req() req: Request) {
    return this.rules.create(dto.name, dto.rules as any, (req as any).admin.id);
  }

  @Patch(':id') @Audit('rules.update') @RequirePermissions(PERMISSIONS.RULES_WRITE)
  update(@Param('id') id: string, @Body() dto: UpdateRuleSetDto) {
    return this.rules.update(id, dto.rules as any);
  }

  @Post(':id/activate') @Audit('rules.activate') @RequirePermissions(PERMISSIONS.RULES_WRITE)
  activate(@Param('id') id: string) { return this.rules.activate(id); }

  @Delete(':id') @Audit('rules.delete') @RequirePermissions(PERMISSIONS.RULES_WRITE)
  remove(@Param('id') id: string) { return this.rules.remove(id); }
}
