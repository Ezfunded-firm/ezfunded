import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';
import { ALL_PERMISSIONS } from '../../common/permissions';

@Injectable()
export class AdminTeamService {
  constructor(private prisma: PrismaService) {}

  listAdmins(p: PaginationDto) {
    return this.prisma.adminUser.findMany({ take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' }, include: { role: true } });
  }
  byId(id: string) { return this.prisma.adminUser.findUnique({ where: { id }, include: { role: true } }); }

  createAdmin(data: { email: string; name?: string; roleId: string }) {
    return this.prisma.adminUser.create({ data: { ...data, email: data.email.toLowerCase() }, include: { role: true } });
  }

  async setRole(id: string, roleId: string) {
    const a = await this.prisma.adminUser.findUnique({ where: { id } });
    if (!a) throw new NotFoundException();
    return this.prisma.adminUser.update({ where: { id }, data: { roleId }, include: { role: true } });
  }

  async setActive(id: string, active: boolean) {
    return this.prisma.adminUser.update({ where: { id }, data: { active } });
  }

  remove(id: string) { return this.prisma.adminUser.delete({ where: { id } }); }

  // Roles
  async listRoles(p: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.adminRole.findMany({ take: p.limit, skip: p.offset, orderBy: { code: 'asc' } }),
      this.prisma.adminRole.count(),
    ]);
    return page(rows, total, p);
  }

  createRole(data: { code: string; name: string; permissions: string[] }) {
    const valid = data.permissions.filter((p) => ALL_PERMISSIONS.includes(p as any));
    return this.prisma.adminRole.create({ data: { ...data, permissions: valid } });
  }

  async updateRole(id: string, data: { name?: string; permissions?: string[] }) {
    const r = await this.prisma.adminRole.findUnique({ where: { id } });
    if (!r) throw new NotFoundException();
    if (r.isSystem && data.permissions) throw new Error('cannot change permissions on system role');
    return this.prisma.adminRole.update({ where: { id }, data });
  }

  removeRole(id: string) { return this.prisma.adminRole.delete({ where: { id } }); }
}
