import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TicketStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.supportTicket.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } });
  }

  async byId(userId: string, id: string) {
    const t = await this.prisma.supportTicket.findFirst({ where: { id, userId }, include: { messages: { orderBy: { createdAt: 'asc' } } } });
    if (!t) throw new NotFoundException();
    return t;
  }

  async create(userId: string, subject: string, body: string) {
    return this.prisma.supportTicket.create({
      data: { userId, subject, messages: { create: { authorId: userId, authorRole: 'USER', body } } },
      include: { messages: true },
    });
  }

  async reply(userId: string, id: string, body: string) {
    const t = await this.prisma.supportTicket.findFirst({ where: { id, userId } });
    if (!t) throw new ForbiddenException();
    return this.prisma.ticketMessage.create({ data: { ticketId: id, authorId: userId, authorRole: 'USER', body } });
  }

  async listAdmin(p: PaginationDto, status?: TicketStatus) {
    const where = status ? { status } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.supportTicket.findMany({ where, take: p.limit, skip: p.offset, orderBy: { updatedAt: 'desc' }, include: { user: { select: { email: true, name: true } } } }),
      this.prisma.supportTicket.count({ where }),
    ]);
    return page(rows, total, p);
  }

  async adminReply(adminId: string, id: string, body: string) {
    return this.prisma.ticketMessage.create({ data: { ticketId: id, authorId: adminId, authorRole: 'ADMIN', body } });
  }

  async setStatus(id: string, status: TicketStatus) {
    return this.prisma.supportTicket.update({ where: { id }, data: { status } });
  }
}
