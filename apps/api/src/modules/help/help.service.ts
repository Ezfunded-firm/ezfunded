import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class HelpService {
  constructor(private prisma: PrismaService) {}

  published(p: PaginationDto) {
    const where: any = { published: true };
    if (p.q) where.OR = [{ title: { contains: p.q, mode: 'insensitive' } }, { body: { contains: p.q, mode: 'insensitive' } }];
    return this.prisma.helpArticle.findMany({ where, take: p.limit, skip: p.offset, orderBy: { updatedAt: 'desc' } });
  }

  bySlug(slug: string) {
    return this.prisma.helpArticle.findUnique({ where: { slug } });
  }

  async listAll(p: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.helpArticle.findMany({ take: p.limit, skip: p.offset, orderBy: { updatedAt: 'desc' } }),
      this.prisma.helpArticle.count(),
    ]);
    return page(rows, total, p);
  }

  byId(id: string) { return this.prisma.helpArticle.findUnique({ where: { id } }); }
  create(d: any) { return this.prisma.helpArticle.create({ data: d }); }
  async update(id: string, d: any) {
    const e = await this.prisma.helpArticle.findUnique({ where: { id } });
    if (!e) throw new NotFoundException();
    return this.prisma.helpArticle.update({ where: { id }, data: d });
  }
  remove(id: string) { return this.prisma.helpArticle.delete({ where: { id } }); }
}
