import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { AnalyticsService } from './analytics.service';

@UseGuards(AuthGuard('jwt'))
@Controller('me/analytics')
export class AnalyticsController {
  constructor(private a: AnalyticsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() overview(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.overview(this.uid(r), aid); }
  @Get('equity') equity(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.equity(this.uid(r), aid); }
  @Get('drawdown') drawdown(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.drawdown(this.uid(r), aid); }
  @Get('winloss') winloss(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.winLoss(this.uid(r), aid); }
  @Get('by-symbol') bySymbol(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.bySymbol(this.uid(r), aid); }
  @Get('monthly') monthly(@Req() r: Request, @Query('accountId') aid?: string) { return this.a.monthly(this.uid(r), aid); }
  @Get('tds') tds(@Req() r: Request) { return this.a.tdsSummary(this.uid(r)); }
}
