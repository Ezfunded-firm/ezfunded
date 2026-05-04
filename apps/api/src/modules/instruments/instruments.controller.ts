import { Controller, Get, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InstrumentsService } from './instruments.service';
import { PaginationDto } from '../../common/pagination.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('instruments')
export class InstrumentsController {
  constructor(private inst: InstrumentsService) {}

  @Get()
  search(@Query() p: PaginationDto, @Query('exchange') exchange?: string, @Query('segment') segment?: string) {
    return this.inst.search(p, { whitelisted: true, exchange, segment });
  }

  @Get(':token')
  async byToken(@Param('token') token: string) {
    const i = await this.inst.byToken(token);
    if (!i) throw new NotFoundException();
    return i;
  }
}
