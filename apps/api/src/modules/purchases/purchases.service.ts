import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PlansService } from '../plans/plans.service';
import { CouponsService } from '../coupons/coupons.service';
import { RazorpayService } from './razorpay.service';
import { AccountsService } from '../accounts/accounts.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class PurchasesService {
  constructor(
    private prisma: PrismaService,
    private plans: PlansService,
    private coupons: CouponsService,
    private rzp: RazorpayService,
    private accounts: AccountsService,
  ) {}

  async createOrder(userId: string, planCode: string, couponCode?: string) {
    const plan = await this.plans.byCode(planCode);
    if (!plan || !plan.active) throw new NotFoundException('plan not found');
    let discountInr = 0;
    if (couponCode) {
      const v = await this.coupons.validate(couponCode, plan.code, plan.feeInr);
      discountInr = v.discountInr;
    }
    const baseInr = plan.feeInr - discountInr;
    const gstInr = Math.round((baseInr * plan.gstPct) / 100);
    const totalInr = baseInr + gstInr;

    const purchase = await this.prisma.purchase.create({
      data: {
        userId, planId: plan.id, amountInr: baseInr, gstInr, totalInr,
        couponCode: couponCode ?? null, discountInr, status: 'CREATED',
      },
    });

    const order = await this.rzp.createOrder(totalInr, purchase.id, { userId, planCode: plan.code });
    return this.prisma.purchase.update({ where: { id: purchase.id }, data: { razorpayOrderId: order.id } });
  }

  async verifyAndActivate(input: { userId: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) {
    const ok = this.rzp.verifySignature(input.razorpay_order_id, input.razorpay_payment_id, input.razorpay_signature);
    if (!ok) throw new BadRequestException('signature mismatch');
    const purchase = await this.prisma.purchase.findUnique({ where: { razorpayOrderId: input.razorpay_order_id } });
    if (!purchase || purchase.userId !== input.userId) throw new NotFoundException('purchase not found');
    if (purchase.status === 'PAID') return purchase;

    const coolingHours = Number(process.env.COOLING_HOURS ?? 48);
    const coolingUntil = new Date(Date.now() + coolingHours * 3600 * 1000);

    const paid = await this.prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        status: 'PAID', paidAt: new Date(), coolingUntil,
        razorpayPaymentId: input.razorpay_payment_id, razorpaySignature: input.razorpay_signature,
      },
    });

    if (purchase.couponCode) await this.coupons.consume(purchase.couponCode);
    await this.accounts.createFromPurchase(paid.id);
    return paid;
  }

  list(userId: string) {
    return this.prisma.purchase.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' },
      include: { plan: { select: { code: true, name: true } } },
    });
  }

  byId(userId: string, id: string) {
    return this.prisma.purchase.findFirst({ where: { id, userId }, include: { plan: true } });
  }

  async listAdmin(p: PaginationDto, status?: string) {
    const where = status ? { status: status as any } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.purchase.findMany({ where, take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' }, include: { plan: true, user: { select: { email: true, name: true } } } }),
      this.prisma.purchase.count({ where }),
    ]);
    return page(rows, total, p);
  }
}
