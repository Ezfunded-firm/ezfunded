import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { parseDuration } from '../../common/duration';

export type AdminPayload = { sub: string; email: string; perms: string[] };

@Injectable()
export class AdminAuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private accessTtl = parseDuration(process.env.ADMIN_ACCESS_TTL, 900);
  private refreshTtl = parseDuration(process.env.ADMIN_REFRESH_TTL, 60 * 60 * 24);

  async findActiveByEmail(email: string) {
    return this.prisma.adminUser.findFirst({
      where: { email: email.toLowerCase(), active: true },
      include: { role: true },
    });
  }

  async issueTokens(adminId: string, email: string, permissions: string[], ctx: { ip?: string; ua?: string } = {}) {
    const payload: AdminPayload = { sub: adminId, email, perms: permissions };
    const accessToken = await this.jwt.signAsync(payload, { secret: process.env.ADMIN_JWT_SECRET!, expiresIn: this.accessTtl.jwt });
    const refreshToken = await this.jwt.signAsync(payload, { secret: process.env.ADMIN_REFRESH_SECRET!, expiresIn: this.refreshTtl.jwt });
    const refreshHash = await bcrypt.hash(refreshToken, 10);
    await this.prisma.adminSession.create({
      data: { adminId, refreshHash, ip: ctx.ip, userAgent: ctx.ua, expiresAt: new Date(Date.now() + this.refreshTtl.ms) },
    });
    return {
      accessToken, refreshToken,
      accessTtl: Math.floor(this.accessTtl.ms / 1000),
      refreshTtl: Math.floor(this.refreshTtl.ms / 1000),
    };
  }

  async refresh(rt: string) {
    let payload: AdminPayload;
    try {
      payload = await this.jwt.verifyAsync<AdminPayload>(rt, { secret: process.env.ADMIN_REFRESH_SECRET! });
    } catch {
      throw new UnauthorizedException('invalid refresh');
    }
    const sessions = await this.prisma.adminSession.findMany({
      where: { adminId: payload.sub, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    const matches = await Promise.all(sessions.map((s) => bcrypt.compare(rt, s.refreshHash)));
    const idx = matches.findIndex(Boolean);
    if (idx === -1) throw new UnauthorizedException('session not found');
    await this.prisma.adminSession.update({ where: { id: sessions[idx].id }, data: { revokedAt: new Date() } });
    const fresh = await this.prisma.adminUser.findUnique({ where: { id: payload.sub }, include: { role: true } });
    if (!fresh || !fresh.active) throw new UnauthorizedException('admin disabled');
    return this.issueTokens(fresh.id, fresh.email, fresh.role.permissions);
  }

  async logout(adminId: string) {
    await this.prisma.adminSession.updateMany({ where: { adminId, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  async verifyAccess(token: string): Promise<AdminPayload> {
    return this.jwt.verifyAsync<AdminPayload>(token, { secret: process.env.ADMIN_JWT_SECRET! });
  }
}
