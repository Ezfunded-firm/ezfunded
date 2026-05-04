import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Request } from 'express';
import { OrdersService } from './orders.service';

class PlaceDto {
  @IsString() accountId!: string;
  @IsString() instrumentToken!: string;
  @IsIn(['BUY', 'SELL']) side!: 'BUY' | 'SELL';
  @IsIn(['MARKET', 'LIMIT', 'SL', 'SL_M']) type!: 'MARKET' | 'LIMIT' | 'SL' | 'SL_M';
  @IsInt() @Min(1) qty!: number;
  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsNumber() triggerPrice?: number;
  @IsNumber() stopLoss!: number;
  @IsOptional() @IsNumber() takeProfit?: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request, @Query('accountId') aid?: string) { return this.orders.listForUser(this.uid(r), aid); }
  @Post() place(@Req() r: Request, @Body() dto: PlaceDto) { return this.orders.place(this.uid(r), dto); }
  @Delete(':id') cancel(@Req() r: Request, @Param('id') id: string) { return this.orders.cancel(this.uid(r), id); }
}
