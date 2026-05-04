import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsString, Matches } from 'class-validator';
import { Request } from 'express';
import { BanksService } from './banks.service';

class CreateDto {
  @Matches(/^\d{8,20}$/) accountNumber!: string;
  @Matches(/^[A-Z]{4}0\w{6}$/) ifsc!: string;
  @IsString() holderName!: string;
}

@UseGuards(AuthGuard('jwt'))
@Controller('banks')
export class BanksController {
  constructor(private banks: BanksService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request) { return this.banks.list(this.uid(r)); }
  @Post() create(@Req() r: Request, @Body() d: CreateDto) { return this.banks.create(this.uid(r), d); }
  @Patch(':id/primary') setPrimary(@Req() r: Request, @Param('id') id: string) { return this.banks.setPrimary(this.uid(r), id); }
  @Delete(':id') remove(@Req() r: Request, @Param('id') id: string) { return this.banks.remove(this.uid(r), id); }
}
