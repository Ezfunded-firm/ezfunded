import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsArray, IsBoolean, IsEmail, IsOptional, IsString } from 'class-validator';
import { AdminTeamService } from './admin-team.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS, ALL_PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class CreateAdminDto { @IsEmail() email!: string; @IsOptional() @IsString() name?: string; @IsString() roleId!: string; }
class SetRoleDto { @IsString() roleId!: string; }
class ActiveDto { @IsBoolean() active!: boolean; }
class CreateRoleDto { @IsString() code!: string; @IsString() name!: string; @IsArray() permissions!: string[]; }
class UpdateRoleDto { @IsOptional() @IsString() name?: string; @IsOptional() @IsArray() permissions?: string[]; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/team')
export class AdminTeamController {
  constructor(private t: AdminTeamService) {}

  @Get('permissions') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  permissions() { return ALL_PERMISSIONS; }

  @Get() @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  list(@Query() p: PaginationDto) { return this.t.listAdmins(p); }

  @Get(':id') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  byId(@Param('id') id: string) { return this.t.byId(id); }

  @Post() @Audit('admin.create') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  create(@Body() dto: CreateAdminDto) { return this.t.createAdmin(dto); }

  @Patch(':id/role') @Audit('admin.role') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  setRole(@Param('id') id: string, @Body() dto: SetRoleDto) { return this.t.setRole(id, dto.roleId); }

  @Patch(':id/active') @Audit('admin.active') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  setActive(@Param('id') id: string, @Body() dto: ActiveDto) { return this.t.setActive(id, dto.active); }

  @Delete(':id') @Audit('admin.delete') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  remove(@Param('id') id: string) { return this.t.remove(id); }

  // ───── Roles ─────
  @Get('roles/all') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  listRoles(@Query() p: PaginationDto) { return this.t.listRoles(p); }

  @Post('roles') @Audit('role.create') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  createRole(@Body() dto: CreateRoleDto) { return this.t.createRole(dto); }

  @Patch('roles/:id') @Audit('role.update') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) { return this.t.updateRole(id, dto); }

  @Delete('roles/:id') @Audit('role.delete') @RequirePermissions(PERMISSIONS.TEAM_WRITE)
  removeRole(@Param('id') id: string) { return this.t.removeRole(id); }
}
