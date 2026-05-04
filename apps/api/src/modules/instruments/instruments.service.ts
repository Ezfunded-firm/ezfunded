import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

export type CreateInstrumentInput = {
  token: string; symbol: string; name?: string;
  exchange: string; segment: string; instrumentType: string;
  lotSize: number; tickSize: number;
  expiry?: Date | null; strike?: number | null; optionType?: string | null;
  whitelisted?: boolean;
};

@Injectable()
export class InstrumentsService {
  constructor(private prisma: PrismaService) {}

  async search(p: PaginationDto, filter: { whitelisted?: boolean; exchange?: string; segment?: string } = {}) {
    const where: any = {};
    if (p.q) where.OR = [
      { symbol: { contains: p.q, mode: 'insensitive' } },
      { name: { contains: p.q, mode: 'insensitive' } },
      { token: { equals: p.q } },
    ];
    if (filter.whitelisted !== undefined) where.whitelisted = filter.whitelisted;
    if (filter.exchange) where.exchange = filter.exchange;
    if (filter.segment) where.segment = filter.segment;
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.instrument.findMany({
        where, take: p.limit, skip: p.offset,
        orderBy: [{ whitelisted: 'desc' }, { symbol: 'asc' }],
      }),
      this.prisma.instrument.count({ where }),
    ]);
    return page(rows, total, p);
  }

  byToken(token: string) { return this.prisma.instrument.findUnique({ where: { token } }); }

  upsert(input: CreateInstrumentInput) {
    return this.prisma.instrument.upsert({ where: { token: input.token }, create: input, update: input });
  }

  bulkUpsert(items: CreateInstrumentInput[]) {
    return this.prisma.$transaction(items.map((i) => this.prisma.instrument.upsert({ where: { token: i.token }, create: i, update: i })));
  }

  async setWhitelisted(token: string, whitelisted: boolean) {
    const exists = await this.prisma.instrument.findUnique({ where: { token } });
    if (!exists) throw new NotFoundException();
    return this.prisma.instrument.update({ where: { token }, data: { whitelisted } });
  }

  remove(token: string) { return this.prisma.instrument.delete({ where: { token } }); }
}
