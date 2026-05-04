import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { HelpService } from './help.service';
import { PaginationDto } from '../../common/pagination.dto';

@Controller('help')
export class HelpController {
  constructor(private h: HelpService) {}

  @Get() list(@Query() p: PaginationDto) { return this.h.published(p); }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    const a = await this.h.bySlug(slug);
    if (!a || !a.published) throw new NotFoundException();
    return a;
  }
}
