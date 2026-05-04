import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DiscountType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

export type CreateCouponInput = {
  code: string; description?: string;
  discountType: DiscountType; amount: number;
  maxRedemptions?: number;
  validFrom?: Date; validUntil?: Date;
  planCodes?: string[]; active?: boolean;
};

@Injectable()
export class CouponsService {
  constructor(private prisma: PrismaService) {}

  async list(p: PaginationDto) {
    const where = p.q ? { code: { contains: p.q, mode: 'insensitive' as const } } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.coupon.findMany({ where, take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' } }),
      this.prisma.coupon.count({ where }),
    ]);
    return page(rows, total, p);
  }

  byId(id: string) { return this.prisma.coupon.findUnique({ where: { id } }); }

  create(input: CreateCouponInput) {
    return this.prisma.coupon.create({ data: { ...input, code: input.code.toUpperCase() } });
  }

  async update(id: string, input: Partial<CreateCouponInput>) {
    const exists = await this.prisma.coupon.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException();
    return this.prisma.coupon.update({ where: { id }, data: { ...input, code: input.code?.toUpperCase() } });
  }

  remove(id: string) { return this.prisma.coupon.update({ where: { id }, data: { active: false } }); }

  async validate(code: string, planCode: string, amountInr: number) {
    const c = await this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!c || !c.active) throw new BadRequestException('invalid coupon');
    const now = new Date();
    if (c.validFrom && c.validFrom > now) throw new BadRequestException('coupon not yet valid');
    if (c.validUntil && c.validUntil < now) throw new BadRequestException('coupon expired');
    if (c.maxRedemptions != null && c.redeemed >= c.maxRedemptions) throw new BadRequestException('coupon exhausted');
    if (c.planCodes.length && !c.planCodes.includes(planCode)) throw new BadRequestException('not applicable to this plan');
    const discount = c.discountType === 'FLAT' ? c.amount : Math.floor((amountInr * c.amount) / 100);
    return { coupon: c, discountInr: Math.min(discount, amountInr) };
  }

  async consume(code: string) {
    return this.prisma.coupon.update({ where: { code: code.toUpperCase() }, data: { redeemed: { increment: 1 } } });
  }
}
