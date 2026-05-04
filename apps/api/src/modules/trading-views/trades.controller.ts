import { Controller, Get, NotFoundException, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { TradingViewsService } from './trading-views.service';

@UseGuards(AuthGuard('jwt'))
@Controller('trades')
export class TradesController {
  constructor(private v: TradingViewsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request, @Query('accountId') aid?: string) { return this.v.trades(this.uid(r), aid); }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const t = await this.v.tradeById(this.uid(r), id);
    if (!t) throw new NotFoundException();
    return t;
  }
}
