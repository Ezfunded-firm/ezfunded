import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async upsertGoogleUser(input: {
    googleId: string;
    email: string;
    name?: string;
    avatarUrl?: string;
  }) {
    const email = input.email.toLowerCase();
    return this.prisma.user.upsert({
      where: { email },
      update: {
        googleId: input.googleId,
        name: input.name,
        avatarUrl: input.avatarUrl,
        emailVerified: true,
      },
      create: {
        email,
        googleId: input.googleId,
        name: input.name,
        avatarUrl: input.avatarUrl,
        emailVerified: true,
      },
    });
  }

  async getOrCreateByEmail(email: string) {
    const e = email.toLowerCase();
    return this.prisma.user.upsert({
      where: { email: e },
      update: { emailVerified: true },
      create: { email: e, emailVerified: true },
    });
  }
}
