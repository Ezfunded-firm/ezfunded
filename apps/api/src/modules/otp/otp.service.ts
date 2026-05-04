import { BadRequestException, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { MailerService } from '../mailer/mailer.service';
import { REDIS } from '../redis/redis.module';

const TTL_SECONDS = 5 * 60;
const RATE_WINDOW = 10 * 60;
const RATE_MAX = 3;

@Injectable()
export class OtpService {
  constructor(
    private prisma: PrismaService,
    private mailer: MailerService,
    @Inject(REDIS) private redis: Redis,
  ) {}

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async request(email: string) {
    const e = email.toLowerCase().trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new BadRequestException('Invalid email');

    const rateKey = `otp:rate:${e}`;
    const count = await this.redis.incr(rateKey);
    if (count === 1) await this.redis.expire(rateKey, RATE_WINDOW);
    if (count > RATE_MAX) throw new HttpException('Too many OTP requests; try later', HttpStatus.TOO_MANY_REQUESTS);

    const code = this.generateCode();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + TTL_SECONDS * 1000);

    await this.prisma.otpRequest.create({ data: { email: e, codeHash, expiresAt } });
    await this.mailer.sendOtp(e, code);

    if (process.env.NODE_ENV !== 'production') console.log(`[dev-otp] ${e} → ${code}`);
    return { sent: true, expiresInSec: TTL_SECONDS };
  }

  async verify(email: string, code: string): Promise<boolean> {
    const e = email.toLowerCase().trim();
    const otp = await this.prisma.otpRequest.findFirst({
      where: { email: e, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp) return false;
    if (otp.attempts >= 5) return false;

    const ok = await bcrypt.compare(code, otp.codeHash);
    if (!ok) {
      await this.prisma.otpRequest.update({
        where: { id: otp.id },
        data: { attempts: otp.attempts + 1 },
      });
      return false;
    }
    await this.prisma.otpRequest.update({
      where: { id: otp.id },
      data: { consumedAt: new Date() },
    });
    return true;
  }
}
