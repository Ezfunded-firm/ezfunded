import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { IsEmail, IsString, Length } from 'class-validator';
import { AdminAuthService } from './admin-auth.service';
import { AdminGuard } from './admin.guard';
import { OtpService } from '../otp/otp.service';
import { PrismaService } from '../prisma/prisma.service';

class RequestOtpDto { @IsEmail() email!: string; }
class VerifyOtpDto { @IsEmail() email!: string; @IsString() @Length(6, 6) code!: string; }

const COOKIE = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };

@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    private auth: AdminAuthService,
    private otp: OtpService,
    private prisma: PrismaService,
  ) {}

  @Post('otp/request') @HttpCode(200)
  async requestOtp(@Body() dto: RequestOtpDto) {
    const admin = await this.auth.findActiveByEmail(dto.email);
    if (!admin) throw new UnauthorizedException('not an admin account');
    return this.otp.request(dto.email);
  }

  @Post('otp/verify') @HttpCode(200)
  async verify(@Body() dto: VerifyOtpDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const ok = await this.otp.verify(dto.email, dto.code);
    if (!ok) throw new UnauthorizedException('invalid code');
    const admin = await this.auth.findActiveByEmail(dto.email);
    if (!admin) throw new UnauthorizedException();
    const tok = await this.auth.issueTokens(admin.id, admin.email, admin.role.permissions, { ip: req.ip, ua: req.get('user-agent') ?? undefined });
    res.cookie('admin_access', tok.accessToken, { ...COOKIE, maxAge: tok.accessTtl * 1000 });
    res.cookie('admin_refresh', tok.refreshToken, { ...COOKIE, maxAge: tok.refreshTtl * 1000 });
    return { admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role.code, permissions: admin.role.permissions } };
  }

  @Post('refresh') @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rt = req.cookies?.admin_refresh;
    if (!rt) throw new UnauthorizedException();
    const tok = await this.auth.refresh(rt);
    res.cookie('admin_access', tok.accessToken, { ...COOKIE, maxAge: tok.accessTtl * 1000 });
    res.cookie('admin_refresh', tok.refreshToken, { ...COOKIE, maxAge: tok.refreshTtl * 1000 });
    return { ok: true };
  }

  @Post('logout') @HttpCode(200) @UseGuards(AdminGuard)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout((req as any).admin.id);
    res.clearCookie('admin_access', COOKIE);
    res.clearCookie('admin_refresh', COOKIE);
    return { ok: true };
  }

  @Get('me') @UseGuards(AdminGuard)
  async me(@Req() req: Request) {
    const a = (req as any).admin;
    const admin = await this.prisma.adminUser.findUnique({ where: { id: a.id }, include: { role: true } });
    if (!admin) throw new UnauthorizedException();
    return { id: admin.id, email: admin.email, name: admin.name, role: admin.role.code, permissions: admin.role.permissions };
  }
}
