import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PlansService } from './plans.service';

@Controller('plans')
export class PlansController {
  constructor(private plans: PlansService) {}

  @Get()
  list() { return this.plans.listActive(); }

  @Get(':code')
  async byCode(@Param('code') code: string) {
    const p = await this.plans.byCode(code);
    if (!p || !p.active) throw new NotFoundException();
    return p;
  }
}
