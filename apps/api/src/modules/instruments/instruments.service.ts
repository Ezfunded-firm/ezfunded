import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';
import { searchPriority, tradability } from './tradable';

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

  async search(
    p: PaginationDto,
    filter: { whitelisted?: boolean; exchange?: string; segment?: string; tradableOnly?: boolean } = {},
  ) {
    const where: any = {};
    if (p.q) where.OR = [
      { symbol: { contains: p.q, mode: 'insensitive' } },
      { name: { contains: p.q, mode: 'insensitive' } },
      { token: { equals: p.q } },
    ];
    if (filter.whitelisted !== undefined) where.whitelisted = filter.whitelisted;
    if (filter.exchange) where.exchange = filter.exchange;
    if (filter.segment) where.segment = filter.segment;
    // Stock F&O block at the SQL layer — speeds up trader-facing search
    if (filter.tradableOnly) where.NOT = { instrumentType: { in: ['FUTSTK', 'OPTSTK'] } };

    const [rowsRaw, total] = await this.prisma.$transaction([
      this.prisma.instrument.findMany({
        where,
        take: p.limit ? p.limit * 2 : 40, // over-fetch a bit so the post-sort returns a full page
        skip: p.offset,
        orderBy: [{ whitelisted: 'desc' }, { symbol: 'asc' }],
      }),
      this.prisma.instrument.count({ where }),
    ]);

    let rows = rowsRaw;
    if (filter.tradableOnly) {
      // Drop anything that fails the tradability rule (catches edge cases SQL can't)
      rows = rows.filter((r) => tradability(r).tradable);
      // Re-rank: spot indices > equity > index F&O
      rows.sort((a, b) => searchPriority(a) - searchPriority(b) || a.symbol.localeCompare(b.symbol));
    }
    if (p.limit) rows = rows.slice(0, p.limit);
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
