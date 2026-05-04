import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { profile: true, kyc: true, mfa: true },
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async upsertGoogleUser(input: { googleId: string; email: string; name?: string; avatarUrl?: string }) {
    const email = input.email.toLowerCase();
    return this.prisma.user.upsert({
      where: { email },
      update: { googleId: input.googleId, name: input.name, avatarUrl: input.avatarUrl, emailVerified: true },
      create: { email, googleId: input.googleId, name: input.name, avatarUrl: input.avatarUrl, emailVerified: true },
    });
  }

  async getOrCreateByEmail(email: string) {
    const e = email.toLowerCase();
    return this.prisma.user.upsert({ where: { email: e }, update: { emailVerified: true }, create: { email: e, emailVerified: true } });
  }

  async list(p: PaginationDto, filter: { status?: UserStatus } = {}) {
    const where: Prisma.UserWhereInput = {};
    if (p.q) where.OR = [{ email: { contains: p.q, mode: 'insensitive' } }, { name: { contains: p.q, mode: 'insensitive' } }];
    if (filter.status) where.status = filter.status;
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where, take: p.limit, skip: p.offset, orderBy: { createdAt: 'desc' },
        include: { profile: true, kyc: { select: { status: true } } },
      }),
      this.prisma.user.count({ where }),
    ]);
    return page(rows, total, p);
  }

  async setStatus(id: string, status: UserStatus, reason?: string, actorId?: string) {
    const u = await this.prisma.user.findUnique({ where: { id } });
    if (!u) throw new NotFoundException('user not found');
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({ where: { id }, data: { status } });
      if (status === 'SUSPENDED' || status === 'BANNED') {
        await tx.suspension.create({
          data: {
            userId: id, reason: reason ?? `admin set status ${status}`,
            severity: status === 'BANNED' ? 'PERMANENT_BAN' : 'SUSPENSION',
            decidedById: actorId,
            decidedAt: new Date(),
          },
        });
      }
      return updated;
    });
  }

  async updateProfile(userId: string, data: { fullName?: string; handle?: string; address?: string; city?: string; state?: string; pincode?: string; dob?: Date }) {
    return this.prisma.userProfile.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  }
}
