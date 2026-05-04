import { Controller, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { AccountsService } from './accounts.service';

@UseGuards(AuthGuard('jwt'))
@Controller('accounts')
export class AccountsController {
  constructor(private a: AccountsService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request) { return this.a.list(this.uid(r)); }

  @Get(':id')
  async byId(@Req() r: Request, @Param('id') id: string) {
    const a = await this.a.byId(this.uid(r), id);
    if (!a) throw new NotFoundException();
    return a;
  }

  @Post(':id/activate')
  activate(@Param('id') id: string) { return this.a.activateIfCoolingPassed(id); }
}
