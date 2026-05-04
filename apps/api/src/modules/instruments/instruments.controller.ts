import { Controller, Get, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InstrumentsService } from './instruments.service';
import { PaginationDto } from '../../common/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@UseGuards(AuthGuard('jwt'))
@Controller('instruments')
export class InstrumentsController {
  constructor(private inst: InstrumentsService, private prisma: PrismaService) {}

  @Get()
  search(@Query() p: PaginationDto, @Query('exchange') exchange?: string, @Query('segment') segment?: string) {
    return this.inst.search(p, { whitelisted: true, exchange, segment, tradableOnly: true });
  }

  /**
   * Returns the canonical NIFTY/BANKNIFTY/FINNIFTY/SENSEX/etc rows so the
   * trader topbar can subscribe with the live tokens that actually exist in
   * the scrip master.
   */
  @Get('indices/list')
  async indices() {
    const symbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'INDIAVIX', 'SENSEX', 'BANKEX'];
    const rows = await this.prisma.instrument.findMany({
      where: { symbol: { in: symbols }, exchange: { in: ['NSE', 'BSE'] } },
      orderBy: [{ exchange: 'asc' }, { symbol: 'asc' }],
    });
    // dedupe by symbol, prefer NSE
    const bySym = new Map<string, typeof rows[number]>();
    for (const r of rows) if (!bySym.has(r.symbol)) bySym.set(r.symbol, r);
    return symbols.flatMap((s) => (bySym.get(s) ? [bySym.get(s)!] : []));
  }

  @Get(':token')
  async byToken(@Param('token') token: string) {
    const i = await this.inst.byToken(token);
    if (!i) throw new NotFoundException();
    return i;
  }
}
