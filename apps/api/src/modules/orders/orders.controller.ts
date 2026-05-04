import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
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

class ModifyDto {
  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsNumber() triggerPrice?: number;
  @IsOptional() @IsInt() @Min(1) qty?: number;
  @IsOptional() @IsNumber() stopLoss?: number;
  @IsOptional() @IsNumber() takeProfit?: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}
  private uid = (r: Request) => (r.user as { id: string }).id;

  @Get() list(@Req() r: Request, @Query('accountId') aid?: string) { return this.orders.listForUser(this.uid(r), aid); }
  @Post() place(@Req() r: Request, @Body() dto: PlaceDto) { return this.orders.place(this.uid(r), dto); }
  @Patch(':id') modify(@Req() r: Request, @Param('id') id: string, @Body() dto: ModifyDto) { return this.orders.modify(this.uid(r), id, dto); }
  @Delete(':id') cancel(@Req() r: Request, @Param('id') id: string) { return this.orders.cancel(this.uid(r), id); }

  @Post('positions/:id/close') closePosition(@Req() r: Request, @Param('id') id: string) {
    return this.orders.closePosition(this.uid(r), id);
  }

  @Post('accounts/:accountId/square-off') squareOff(@Req() r: Request, @Param('accountId') accountId: string) {
    return this.orders.squareOffAccount(this.uid(r), accountId);
  }
}
