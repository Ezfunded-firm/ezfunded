import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PayoutStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RazorpayService } from '../purchases/razorpay.service';
import { PaginationDto, page } from '../../common/pagination.dto';

const TDS_PCT = Number(process.env.TDS_PCT ?? 10);

@Injectable()
export class PayoutsService {
  constructor(private prisma: PrismaService, private rzp: RazorpayService) {}

  async request(userId: string, accountId: string, amountInr: number, bankAccountId?: string) {
    const account = await this.prisma.tradingAccount.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new NotFoundException('account');
    if (account.phase !== 'FUNDED') throw new BadRequestException('account is not funded');

    const kyc = await this.prisma.kycRecord.findUnique({ where: { userId }, include: { bank: true } });
    if (!kyc || kyc.status !== 'APPROVED') throw new BadRequestException('KYC not approved');

    const bank = bankAccountId
      ? await this.prisma.bankAccount.findFirst({ where: { id: bankAccountId, userId } })
      : kyc.bank;
    if (!bank) throw new BadRequestException('no verified bank account');

    if (amountInr < 100) throw new BadRequestException('amount too low');
    const totalProfit = Number(account.totalProfit);
    if (amountInr > totalProfit) throw new BadRequestException('amount exceeds available profit');

    // Cooldown check
    const last = await this.prisma.payout.findFirst({ where: { accountId, status: { in: ['PAID', 'APPROVED'] } }, orderBy: { paidAt: 'desc' } });
    const coolDays = Number(process.env.PAYOUT_COOLDOWN_DAYS ?? 21);
    if (last?.paidAt && Date.now() - last.paidAt.getTime() < coolDays * 86400_000) {
      throw new BadRequestException(`cooldown ${coolDays} days between payouts`);
    }

    const tdsInr = Math.round((amountInr * TDS_PCT) / 100);
    const netInr = amountInr - tdsInr;

    return this.prisma.payout.create({
      data: { userId, accountId, bankAccountId: bank.id, amountInr, tdsInr, netInr, status: 'REQUESTED' },
    });
  }

  list(userId: string) { return this.prisma.payout.findMany({ where: { userId }, orderBy: { requestedAt: 'desc' } }); }

  byId(userId: string, id: string) { return this.prisma.payout.findFirst({ where: { id, userId } }); }

  byIdAdmin(id: string) {
    return this.prisma.payout.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        account: { select: { id: true, plan: { select: { code: true, name: true } } } },
      },
    });
  }

  async listAdmin(p: PaginationDto, status?: PayoutStatus) {
    const where = status ? { status } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.payout.findMany({ where, take: p.limit, skip: p.offset, orderBy: { requestedAt: 'desc' }, include: { user: { select: { email: true, name: true } } } }),
      this.prisma.payout.count({ where }),
    ]);
    return page(rows, total, p);
  }

  async approve(id: string, adminId: string) {
    const p = await this.prisma.payout.findUnique({ where: { id } });
    if (!p) throw new NotFoundException();
    if (p.status !== 'REQUESTED') throw new BadRequestException('not in requestable state');
    return this.prisma.payout.update({ where: { id }, data: { status: 'APPROVED', approvedAt: new Date(), approvedById: adminId } });
  }

  async reject(id: string, reason: string, adminId: string) {
    const p = await this.prisma.payout.findUnique({ where: { id } });
    if (!p) throw new NotFoundException();
    if (p.status !== 'REQUESTED') throw new BadRequestException('not in requestable state');
    return this.prisma.payout.update({ where: { id }, data: { status: 'REJECTED', rejectionReason: reason, approvedById: adminId } });
  }

  async pay(id: string) {
    const p = await this.prisma.payout.findUnique({ where: { id }, include: { user: { include: { banks: true } } } });
    if (!p || p.status !== 'APPROVED') throw new BadRequestException('not approved');
    const bank = p.bankAccountId ? await this.prisma.bankAccount.findUnique({ where: { id: p.bankAccountId } }) : p.user.banks.find((b) => b.isPrimary);
    if (!bank) throw new BadRequestException('no bank account');
    const out = await this.rzp.createPayout({
      account_number: bank.accountNumber, ifsc: bank.ifsc, name: bank.holderName,
      amountInr: p.netInr, reference_id: p.id, notes: { payoutId: p.id, userId: p.userId },
    });
    return this.prisma.payout.update({ where: { id }, data: { status: 'PAID', paidAt: new Date(), razorpayPayoutId: (out as any).id } });
  }
}
