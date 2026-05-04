import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, SuspensionSeverity, SuspensionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class SuspensionsService {
  constructor(private prisma: PrismaService) {}

  async list(p: PaginationDto, status?: SuspensionStatus) {
    const where: Prisma.SuspensionWhereInput = status ? { status } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.suspension.findMany({ where, take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' }, include: { user: { select: { email: true, name: true } } } }),
      this.prisma.suspension.count({ where }),
    ]);
    return page(rows, total, p);
  }

  byId(id: string) { return this.prisma.suspension.findUnique({ where: { id } }); }

  create(data: { userId: string; reason: string; severity: SuspensionSeverity; evidence?: any; decidedById?: string }) {
    return this.prisma.$transaction(async (tx) => {
      const sus = await tx.suspension.create({
        data: { ...data, decidedAt: new Date(), evidence: data.evidence ?? Prisma.JsonNull },
      });
      const next = data.severity === 'PERMANENT_BAN' ? 'BANNED' : data.severity === 'WARNING' ? 'ACTIVE' : 'SUSPENDED';
      await tx.user.update({ where: { id: data.userId }, data: { status: next as any } });
      return sus;
    });
  }

  async lift(id: string, adminId: string) {
    const s = await this.prisma.suspension.findUnique({ where: { id } });
    if (!s) throw new NotFoundException();
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.suspension.update({ where: { id }, data: { status: 'LIFTED', decidedById: adminId, decidedAt: new Date() } });
      await tx.user.update({ where: { id: s.userId }, data: { status: 'ACTIVE' } });
      return updated;
    });
  }

  remove(id: string) { return this.prisma.suspension.delete({ where: { id } }); }
}
