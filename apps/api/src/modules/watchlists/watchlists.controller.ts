import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsString } from 'class-validator';
import { Request } from 'express';
import { WatchlistsService } from './watchlists.service';

class CreateDto { @IsString() name!: string; }
class AddItemDto { @IsString() instrumentToken!: string; }

@UseGuards(AuthGuard('jwt'))
@Controller('watchlists')
export class WatchlistsController {
  constructor(private wl: WatchlistsService) {}

  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request) { return this.wl.list(this.uid(r)); }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const w = await this.wl.get(this.uid(r), id);
    if (!w) throw new NotFoundException();
    return w;
  }

  @Post() create(@Req() r: Request, @Body() d: CreateDto) { return this.wl.create(this.uid(r), d.name); }

  @Patch(':id') rename(@Req() r: Request, @Param('id') id: string, @Body() d: CreateDto) { return this.wl.rename(this.uid(r), id, d.name); }

  @Delete(':id') remove(@Req() r: Request, @Param('id') id: string) { return this.wl.remove(this.uid(r), id); }

  @Post(':id/items') addItem(@Req() r: Request, @Param('id') id: string, @Body() d: AddItemDto) {
    return this.wl.addInstrument(this.uid(r), id, d.instrumentToken);
  }

  @Delete(':id/items/:itemId')
  removeItem(@Req() r: Request, @Param('id') id: string, @Param('itemId') itemId: string) {
    return this.wl.removeInstrument(this.uid(r), id, itemId);
  }
}
