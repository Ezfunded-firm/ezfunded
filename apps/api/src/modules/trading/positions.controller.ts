import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('positions')
export class PositionsController {
  @Get()
  list() {
    // TODO: read from positions table; computed by simulator + tick stream
    return [
      { id: 'pos_1', symbol: 'RELIANCE', token: '2885', side: 'BUY', qty: 1, avg: 2948.2, sl: 2930, openedAt: new Date().toISOString() },
    ];
  }
}
