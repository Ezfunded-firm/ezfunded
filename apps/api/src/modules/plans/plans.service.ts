import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

export type CreatePlanInput = {
  code: string; name: string; description?: string;
  feeInr: number; gstPct?: number; accountSizeInr: bigint | number;
  steps: number; splitPctTrader: number;
  active?: boolean; sortOrder?: number; features?: any[]; ruleSetId?: string | null;
};

@Injectable()
export class PlansService {
  constructor(private prisma: PrismaService) {}

  listActive() {
    return this.prisma.plan.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } });
  }

  byCode(code: string) {
    return this.prisma.plan.findUnique({ where: { code } });
  }

  byId(id: string) {
    return this.prisma.plan.findUnique({ where: { id }, include: { ruleSet: true } });
  }

  async listAll(p: PaginationDto) {
    const where = p.q ? { OR: [{ code: { contains: p.q, mode: 'insensitive' as const } }, { name: { contains: p.q, mode: 'insensitive' as const } }] } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.plan.findMany({ where, take: p.limit, skip: p.offset, orderBy: { sortOrder: 'asc' }, include: { ruleSet: { select: { id: true, name: true, version: true } } } }),
      this.prisma.plan.count({ where }),
    ]);
    return page(rows, total, p);
  }

  create(input: CreatePlanInput) {
    return this.prisma.plan.create({
      data: {
        code: input.code, name: input.name, description: input.description,
        feeInr: input.feeInr, gstPct: input.gstPct ?? 18,
        accountSizeInr: BigInt(input.accountSizeInr),
        steps: input.steps, splitPctTrader: input.splitPctTrader,
        active: input.active ?? true, sortOrder: input.sortOrder ?? 0,
        features: input.features ?? [], ruleSetId: input.ruleSetId ?? null,
      },
    });
  }

  async update(id: string, input: Partial<CreatePlanInput>) {
    const existing = await this.prisma.plan.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    return this.prisma.plan.update({
      where: { id },
      data: {
        ...input,
        accountSizeInr: input.accountSizeInr !== undefined ? BigInt(input.accountSizeInr) : undefined,
        features: input.features ?? undefined,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.plan.update({ where: { id }, data: { active: false } });
  }
}
