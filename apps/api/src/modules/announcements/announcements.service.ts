import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class AnnouncementsService {
  constructor(private prisma: PrismaService) {}

  active() {
    const now = new Date();
    return this.prisma.announcement.findMany({
      where: {
        active: true,
        OR: [{ startsAt: null }, { startsAt: { lte: now } }],
        AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async list(p: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.announcement.findMany({ take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' } }),
      this.prisma.announcement.count(),
    ]);
    return page(rows, total, p);
  }

  byId(id: string) { return this.prisma.announcement.findUnique({ where: { id } }); }
  create(data: any, adminId: string) { return this.prisma.announcement.create({ data: { ...data, createdById: adminId } }); }
  async update(id: string, data: any) {
    const exists = await this.prisma.announcement.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException();
    return this.prisma.announcement.update({ where: { id }, data });
  }
  remove(id: string) { return this.prisma.announcement.delete({ where: { id } }); }
}
