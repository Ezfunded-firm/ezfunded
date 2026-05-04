import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsString } from 'class-validator';
import { Request } from 'express';
import { TicketsService } from './tickets.service';

class CreateDto { @IsString() subject!: string; @IsString() body!: string; }
class ReplyDto { @IsString() body!: string; }

@UseGuards(AuthGuard('jwt'))
@Controller('tickets')
export class TicketsController {
  constructor(private t: TicketsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request) { return this.t.list(this.uid(r)); }
  @Get(':id') byId(@Req() r: Request, @Param('id') id: string) { return this.t.byId(this.uid(r), id); }
  @Post() create(@Req() r: Request, @Body() d: CreateDto) { return this.t.create(this.uid(r), d.subject, d.body); }
  @Post(':id/reply') reply(@Req() r: Request, @Param('id') id: string, @Body() d: ReplyDto) { return this.t.reply(this.uid(r), id, d.body); }
}
