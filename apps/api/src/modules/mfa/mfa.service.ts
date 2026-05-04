import { BadRequestException, Injectable } from '@nestjs/common';
import { authenticator } from 'otplib';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

const APP_ISSUER = 'EzFunded';

@Injectable()
export class MfaService {
  constructor(private prisma: PrismaService) {}

  async status(userId: string) {
    const r = await this.prisma.mfaSecret.findUnique({ where: { userId } });
    return { enrolled: !!r?.enabledAt, enrolledAt: r?.enabledAt ?? null, hasRecoveryCodes: (r?.recoveryCodes?.length ?? 0) > 0 };
  }

  /** Generate a fresh secret + provisioning URI. Does NOT enable MFA yet — user must verify a code. */
  async beginEnroll(userId: string, email: string) {
    const secret = authenticator.generateSecret();
    await this.prisma.mfaSecret.upsert({
      where: { userId },
      create: { userId, totpSecret: secret, recoveryCodes: [], enabledAt: null },
      update: { totpSecret: secret, recoveryCodes: [], enabledAt: null },
    });
    const otpauth = authenticator.keyuri(email, APP_ISSUER, secret);
    return { secret, otpauth };
  }

  /** Verify a TOTP code against the user's secret. Optionally also marks MFA as enabled. */
  async verify(userId: string, code: string, opts: { enable?: boolean } = {}) {
    const r = await this.prisma.mfaSecret.findUnique({ where: { userId } });
    if (!r) throw new BadRequestException('MFA not enrolled — start enrollment first');
    const ok = authenticator.verify({ token: code, secret: r.totpSecret });
    if (!ok) throw new BadRequestException('invalid TOTP code');
    if (opts.enable && !r.enabledAt) {
      const recoveryCodes = Array.from({ length: 10 }, () => randomBytes(5).toString('hex'));
      await this.prisma.mfaSecret.update({
        where: { userId },
        data: { enabledAt: new Date(), recoveryCodes },
      });
      return { ok: true, recoveryCodes };
    }
    return { ok: true };
  }

  async useRecoveryCode(userId: string, code: string) {
    const r = await this.prisma.mfaSecret.findUnique({ where: { userId } });
    if (!r || !r.recoveryCodes.includes(code)) throw new BadRequestException('invalid recovery code');
    const remaining = r.recoveryCodes.filter((c) => c !== code);
    await this.prisma.mfaSecret.update({ where: { userId }, data: { recoveryCodes: remaining } });
    return { ok: true, remaining: remaining.length };
  }

  async disable(userId: string, code: string) {
    await this.verify(userId, code);
    await this.prisma.mfaSecret.delete({ where: { userId } });
    return { ok: true };
  }
}
