import { Controller, Get, NotFoundException, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { TradingViewsService } from './trading-views.service';

@UseGuards(AuthGuard('jwt'))
@Controller('positions')
export class PositionsController {
  constructor(private v: TradingViewsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request, @Query('accountId') aid?: string, @Query('status') status?: 'OPEN' | 'CLOSED') {
    return this.v.positions(this.uid(r), aid, status);
  }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const p = await this.v.positionById(this.uid(r), id);
    if (!p) throw new NotFoundException();
    return p;
  }
}
