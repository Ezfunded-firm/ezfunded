import { Controller, Get, Post, Req, UseGuards, Body, BadRequestException, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsString, MinLength } from 'class-validator';
import { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';

class AppealDto { @IsString() @MinLength(20) text!: string; }

@UseGuards(AuthGuard('jwt'))
@Controller('me/suspensions')
export class SuspensionsController {
  constructor(private prisma: PrismaService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get()
  list(@Req() r: Request) {
    return this.prisma.suspension.findMany({ where: { userId: this.uid(r) }, orderBy: { createdAt: 'desc' } });
  }

  @Post(':id/appeal')
  async appeal(@Req() r: Request, @Param('id') id: string, @Body() d: AppealDto) {
    const sus = await this.prisma.suspension.findFirst({ where: { id, userId: this.uid(r) } });
    if (!sus) throw new BadRequestException();
    if (sus.appealed) throw new BadRequestException('already appealed');
    return this.prisma.suspension.update({ where: { id }, data: { appealed: true, appealText: d.text } });
  }
}
