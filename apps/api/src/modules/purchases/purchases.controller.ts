import { Body, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsOptional, IsString } from 'class-validator';
import { Request } from 'express';
import { PurchasesService } from './purchases.service';

class CreateOrderDto { @IsString() planCode!: string; @IsOptional() @IsString() couponCode?: string; }
class VerifyDto {
  @IsString() razorpay_order_id!: string;
  @IsString() razorpay_payment_id!: string;
  @IsString() razorpay_signature!: string;
}

@UseGuards(AuthGuard('jwt'))
@Controller('purchases')
export class PurchasesController {
  constructor(private p: PurchasesService) {}

  private uid = (r: Request) => (r.user as { id: string }).id;

  @Post() create(@Req() r: Request, @Body() d: CreateOrderDto) {
    return this.p.createOrder(this.uid(r), d.planCode, d.couponCode);
  }

  @Post('verify') verify(@Req() r: Request, @Body() d: VerifyDto) {
    return this.p.verifyAndActivate({ userId: this.uid(r), ...d });
  }

  @Get() list(@Req() r: Request) { return this.p.list(this.uid(r)); }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const p = await this.p.byId(this.uid(r), id);
    if (!p) throw new NotFoundException();
    return p;
  }
}
