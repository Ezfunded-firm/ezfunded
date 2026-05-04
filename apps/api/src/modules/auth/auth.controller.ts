import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { IsEmail, IsString, Length } from 'class-validator';
import { AuthService } from './auth.service';
import { OtpService } from '../otp/otp.service';
import { UsersService } from '../users/users.service';
import { isGoogleEnabled } from './strategies/google.strategy';
import { GoogleEnabledGuard } from './strategies/google.guard';

class RequestOtpDto {
  @IsEmail()
  email!: string;
}

class VerifyOtpDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Length(6, 6)
  code!: string;
}

const COOKIE_BASE = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(
    private auth: AuthService,
    private otp: OtpService,
    private users: UsersService,
  ) {}

  // ───────── Email OTP ─────────
  @Post('otp/request')
  @HttpCode(200)
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.otp.request(dto.email);
  }

  @Post('otp/verify')
  @HttpCode(200)
  async verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const ok = await this.otp.verify(dto.email, dto.code);
    if (!ok) throw new UnauthorizedException('Invalid or expired code');

    const user = await this.users.getOrCreateByEmail(dto.email);
    const tokens = await this.auth.issueTokens(user.id, user.email, {
      ip: req.ip,
      ua: req.get('user-agent') ?? undefined,
    });
    this.setAuthCookies(res, tokens);
    return { user: { id: user.id, email: user.email, name: user.name } };
  }

  // ───────── Public config (so the web app knows which methods to show) ─────────
  @Get('config')
  config() {
    return {
      google: isGoogleEnabled(),
      callbackPath: '/auth/google',
    };
  }

  // ───────── Google OAuth ─────────
  @Get('google')
  @UseGuards(GoogleEnabledGuard)
  googleStart() { /* redirect handled by passport */ }

  @Get('google/callback')
  @UseGuards(GoogleEnabledGuard)
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const profile = req.user as { googleId: string; email: string; name?: string; avatarUrl?: string };
    if (!profile?.email) throw new UnauthorizedException('Google profile missing email');
    const user = await this.users.upsertGoogleUser(profile);
    const tokens = await this.auth.issueTokens(user.id, user.email, {
      ip: req.ip, ua: req.get('user-agent') ?? undefined,
    });
    this.setAuthCookies(res, tokens);
    res.redirect(`${process.env.WEB_ORIGIN ?? 'http://localhost:3000'}/app`);
  }

  // ───────── Session ─────────
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rt = req.cookies?.refresh_token;
    if (!rt) throw new UnauthorizedException('No refresh');
    const tokens = await this.auth.refresh(rt);
    this.setAuthCookies(res, tokens);
    return { ok: true };
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(AuthGuard('jwt'))
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const u = req.user as { id: string };
    await this.auth.logout(u.id);
    res.clearCookie('access_token', COOKIE_BASE);
    res.clearCookie('refresh_token', COOKIE_BASE);
    return { ok: true };
  }

  @Get('sessions')
  @UseGuards(AuthGuard('jwt'))
  sessions(@Req() req: Request) {
    return this.auth.listSessions((req.user as { id: string }).id);
  }

  @Post('sessions/:id/revoke')
  @HttpCode(200)
  @UseGuards(AuthGuard('jwt'))
  revokeSession(@Req() req: Request, @Body() _: any) {
    const id = req.params.id ?? '';
    return this.auth.revokeSession((req.user as { id: string }).id, id);
  }

  @Get('login-history')
  @UseGuards(AuthGuard('jwt'))
  history(@Req() req: Request) {
    return this.auth.loginHistory((req.user as { id: string }).id);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async me(@Req() req: Request) {
    const u = req.user as { id: string };
    const user = await this.users.findById(u.id);
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      status: user.status,
      kycStatus: user.kyc?.status ?? 'PENDING',
    };
  }

  private setAuthCookies(
    res: Response,
    tokens: { accessToken: string; refreshToken: string; accessTtl: number; refreshTtl: number },
  ) {
    res.cookie('access_token', tokens.accessToken, { ...COOKIE_BASE, maxAge: tokens.accessTtl * 1000 });
    res.cookie('refresh_token', tokens.refreshToken, { ...COOKIE_BASE, maxAge: tokens.refreshTtl * 1000 });
  }
}
