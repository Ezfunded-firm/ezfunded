import { UseGuards } from '@nestjs/common';
import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';
import { InstrumentsService } from '../instruments/instruments.service';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../../common/pagination.dto';
import { IndexQuote, Instrument, InstrumentsPage } from './types';

@UseGuards(AuthGuard('jwt'))
@Resolver(() => Instrument)
export class InstrumentsResolver {
  constructor(private inst: InstrumentsService, private prisma: PrismaService) {}

  @Query(() => InstrumentsPage, { description: 'Search whitelisted instruments by symbol/name/token.' })
  async instruments(
    @Args('q', { nullable: true }) q?: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 20 }) limit = 20,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset = 0,
    @Args('exchange', { nullable: true }) exchange?: string,
    @Args('segment', { nullable: true }) segment?: string,
  ): Promise<InstrumentsPage> {
    const p: PaginationDto = { q, limit, offset } as PaginationDto;
    return this.inst.search(p, { whitelisted: true, exchange, segment, tradableOnly: true }) as Promise<InstrumentsPage>;
  }

  @Query(() => Instrument, { nullable: true })
  instrument(@Args('token') token: string) {
    return this.inst.byToken(token);
  }

  @Query(() => [IndexQuote], { description: 'Returns canonical NSE/BSE index instruments with their live tokens.' })
  async indices(): Promise<IndexQuote[]> {
    const symbols = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'INDIAVIX', 'SENSEX', 'BANKEX'];
    const rows = await this.prisma.instrument.findMany({
      where: { symbol: { in: symbols }, exchange: { in: ['NSE', 'BSE'] } },
      orderBy: [{ exchange: 'asc' }, { symbol: 'asc' }],
    });
    const bySym = new Map<string, typeof rows[number]>();
    for (const r of rows) if (!bySym.has(r.symbol)) bySym.set(r.symbol, r);
    return symbols.flatMap((s) => {
      const r = bySym.get(s);
      return r ? [{ token: r.token, symbol: r.symbol, exchange: r.exchange, name: r.name }] : [];
    });
  }
}
