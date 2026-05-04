import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

const sha = (v: string) => createHash('sha256').update(v.trim().toUpperCase()).digest('hex');

@Injectable()
export class KycService {
  constructor(private prisma: PrismaService) {}

  get(userId: string) {
    return this.prisma.kycRecord.findUnique({ where: { userId }, include: { bank: true } });
  }

  async submitPan(userId: string, panNumber: string, panName: string) {
    const hash = sha(panNumber);
    const existing = await this.prisma.kycRecord.findFirst({ where: { panHash: hash, NOT: { userId } } });
    if (existing) throw new ConflictException('PAN already used by another account');
    return this.prisma.kycRecord.upsert({
      where: { userId },
      create: { userId, panNumber, panHash: hash, panName, status: 'PENDING' },
      update: { panNumber, panHash: hash, panName, status: 'PENDING', rejectionReason: null },
    });
  }

  async submitAadhaar(userId: string, aadhaarFull: string) {
    const last4 = aadhaarFull.slice(-4);
    const hash = sha(aadhaarFull);
    const existing = await this.prisma.kycRecord.findFirst({ where: { aadhaarHash: hash, NOT: { userId } } });
    if (existing) throw new ConflictException('Aadhaar already used by another account');
    return this.prisma.kycRecord.update({
      where: { userId },
      data: { aadhaarLast4: last4, aadhaarHash: hash },
    });
  }

  async submitSelfie(userId: string, s3Key: string, livenessScore?: number) {
    const rec = await this.prisma.kycRecord.findUnique({ where: { userId } });
    if (!rec) throw new BadRequestException('start with PAN first');
    return this.prisma.kycRecord.update({ where: { userId }, data: { selfieS3Key: s3Key, livenessScore } });
  }

  async submitAddress(userId: string, s3Key: string, type: string) {
    return this.prisma.kycRecord.update({ where: { userId }, data: { addressDocS3: s3Key, addressDocType: type } });
  }

  async submitBank(userId: string, accountNumber: string, ifsc: string, holderName: string) {
    return this.prisma.$transaction(async (tx) => {
      const bank = await tx.bankAccount.upsert({
        where: { userId_accountNumber_ifsc: { userId, accountNumber, ifsc } },
        create: { userId, accountNumber, ifsc, holderName, isPrimary: true },
        update: { holderName },
      });
      const kyc = await tx.kycRecord.update({ where: { userId }, data: { bankAccountId: bank.id } });
      return { kyc, bank };
    });
  }

  async submitForReview(userId: string) {
    const rec = await this.prisma.kycRecord.findUnique({ where: { userId } });
    if (!rec) throw new BadRequestException('start KYC first');
    if (!rec.panHash || !rec.aadhaarHash || !rec.selfieS3Key || !rec.addressDocS3 || !rec.bankAccountId) {
      throw new BadRequestException('all KYC steps required before submitting');
    }
    return this.prisma.kycRecord.update({ where: { userId }, data: { status: 'IN_REVIEW', submittedAt: new Date() } });
  }

  async listForAdmin(p: PaginationDto, status?: string) {
    const where = status ? { status: status as any } : {};
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.kycRecord.findMany({ where, take: p.limit, skip: p.offset, orderBy: { submittedAt: 'desc' }, include: { user: { select: { email: true, name: true } }, bank: true } }),
      this.prisma.kycRecord.count({ where }),
    ]);
    return page(rows, total, p);
  }

  async review(id: string, decision: 'APPROVED' | 'REJECTED', reason: string | undefined, adminId: string) {
    const rec = await this.prisma.kycRecord.findUnique({ where: { id } });
    if (!rec) throw new NotFoundException();
    return this.prisma.kycRecord.update({
      where: { id },
      data: {
        status: decision,
        rejectionReason: decision === 'REJECTED' ? reason ?? 'rejected' : null,
        reviewedAt: new Date(),
        reviewedById: adminId,
      },
    });
  }
}
