import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS } from '../redis/redis.module';
import { parseDuration } from '../../common/duration';

export type JwtPayload = { sub: string; email: string };

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    @Inject(REDIS) private redis: Redis,
  ) {}

  private accessTtl = parseDuration(process.env.JWT_ACCESS_TTL, 900);
  private refreshTtl = parseDuration(process.env.JWT_REFRESH_TTL, 60 * 60 * 24 * 30);

  async issueTokens(userId: string, email: string, ctx: { ip?: string; ua?: string } = {}) {
    const payload: JwtPayload = { sub: userId, email };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET!,
      expiresIn: this.accessTtl.jwt,
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET!,
      expiresIn: this.refreshTtl.jwt,
    });

    const refreshHash = await bcrypt.hash(refreshToken, 10);
    const expiresAt = new Date(Date.now() + this.refreshTtl.ms);
    await this.prisma.session.create({
      data: { userId, refreshHash, ip: ctx.ip, userAgent: ctx.ua, expiresAt },
    });

    return {
      accessToken, refreshToken,
      accessTtl: Math.floor(this.accessTtl.ms / 1000),
      refreshTtl: Math.floor(this.refreshTtl.ms / 1000),
    };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET!,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh');
    }
    const sessions = await this.prisma.session.findMany({
      where: { userId: payload.sub, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    const match = await Promise.all(sessions.map((s) => bcrypt.compare(refreshToken, s.refreshHash)));
    const idx = match.findIndex(Boolean);
    if (idx === -1) throw new UnauthorizedException('Session not found');

    await this.prisma.session.update({
      where: { id: sessions[idx].id },
      data: { revokedAt: new Date() },
    });
    return this.issueTokens(payload.sub, payload.email);
  }

  async logout(userId: string) {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  listSessions(userId: string) {
    return this.prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' }, take: 30,
      select: { id: true, ip: true, userAgent: true, geo: true, createdAt: true, expiresAt: true },
    });
  }

  async revokeSession(userId: string, id: string) {
    return this.prisma.session.updateMany({ where: { id, userId, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  loginHistory(userId: string) {
    return this.prisma.loginEvent.findMany({
      where: { userId },
      orderBy: { at: 'desc' }, take: 30,
    });
  }
}
