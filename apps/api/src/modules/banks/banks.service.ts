import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BanksService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.bankAccount.findMany({ where: { userId }, orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }] });
  }

  async create(userId: string, input: { accountNumber: string; ifsc: string; holderName: string }) {
    const count = await this.prisma.bankAccount.count({ where: { userId } });
    return this.prisma.bankAccount.create({
      data: { userId, ...input, isPrimary: count === 0 },
    });
  }

  async setPrimary(userId: string, id: string) {
    const b = await this.prisma.bankAccount.findFirst({ where: { id, userId } });
    if (!b) throw new NotFoundException();
    return this.prisma.$transaction([
      this.prisma.bankAccount.updateMany({ where: { userId }, data: { isPrimary: false } }),
      this.prisma.bankAccount.update({ where: { id }, data: { isPrimary: true } }),
    ]).then(([, r]) => r);
  }

  async remove(userId: string, id: string) {
    const b = await this.prisma.bankAccount.findFirst({ where: { id, userId } });
    if (!b) throw new NotFoundException();
    if (b.isPrimary) throw new ForbiddenException('cannot remove primary bank — set another as primary first');
    return this.prisma.bankAccount.delete({ where: { id } });
  }
}
