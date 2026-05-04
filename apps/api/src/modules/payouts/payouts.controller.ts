import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsNumber, Min } from 'class-validator';

class RequestPayoutDto {
  @IsNumber() @Min(100) amount!: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('payouts')
export class PayoutsController {
  private payouts: Array<{ id: string; gross: number; tds: number; net: number; status: string; requestedAt: string }> = [];

  @Get()
  list() { return this.payouts; }

  @Post()
  request(@Body() dto: RequestPayoutDto) {
    const tds = Math.round(dto.amount * 0.10); // 10% u/s 194J
    const p = {
      id: 'pay_' + Math.random().toString(36).slice(2, 10),
      gross: dto.amount,
      tds,
      net: dto.amount - tds,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
    this.payouts.push(p);
    return p;
  }
}
