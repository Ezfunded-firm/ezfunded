import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsString, Length } from 'class-validator';
import { Request } from 'express';
import { MfaService } from './mfa.service';

class CodeDto { @IsString() @Length(6, 6) code!: string; }
class RecoveryDto { @IsString() code!: string; }

@UseGuards(AuthGuard('jwt'))
@Controller('mfa')
export class MfaController {
  constructor(private mfa: MfaService) {}
  private user = (r: Request) => r.user as { id: string; email: string };

  @Get('status') status(@Req() r: Request) { return this.mfa.status(this.user(r).id); }

  @Post('enroll')
  enroll(@Req() r: Request) {
    const u = this.user(r);
    return this.mfa.beginEnroll(u.id, u.email);
  }

  @Post('verify')
  verify(@Req() r: Request, @Body() d: CodeDto) {
    return this.mfa.verify(this.user(r).id, d.code, { enable: true });
  }

  @Post('challenge')
  challenge(@Req() r: Request, @Body() d: CodeDto) {
    return this.mfa.verify(this.user(r).id, d.code);
  }

  @Post('recovery')
  recovery(@Req() r: Request, @Body() d: RecoveryDto) {
    return this.mfa.useRecoveryCode(this.user(r).id, d.code);
  }

  @Post('disable')
  disable(@Req() r: Request, @Body() d: CodeDto) {
    return this.mfa.disable(this.user(r).id, d.code);
  }
}
