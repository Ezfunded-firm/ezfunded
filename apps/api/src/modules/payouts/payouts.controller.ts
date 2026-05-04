import { Body, Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Request } from 'express';
import { PayoutsService } from './payouts.service';

class RequestDto {
  @IsString() accountId!: string;
  @IsInt() @Min(100) amountInr!: number;
  @IsOptional() @IsString() bankAccountId?: string;
}

@UseGuards(AuthGuard('jwt'))
@Controller('payouts')
export class PayoutsController {
  constructor(private p: PayoutsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request) { return this.p.list(this.uid(r)); }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const x = await this.p.byId(this.uid(r), id);
    if (!x) throw new NotFoundException();
    return x;
  }

  @Post() request(@Req() r: Request, @Body() d: RequestDto) {
    return this.p.request(this.uid(r), d.accountId, d.amountInr, d.bankAccountId);
  }
}
