import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

class PlaceOrderDto {
  @IsString() instrumentToken!: string;
  @IsIn(['BUY', 'SELL']) side!: 'BUY' | 'SELL';
  @IsIn(['MARKET', 'LIMIT', 'SL']) type!: 'MARKET' | 'LIMIT' | 'SL';
  @IsNumber() @Min(1) qty!: number;
  @IsOptional() @IsNumber() price?: number;
  @IsNumber() stopLoss!: number; // mandatory in v3 rules
  @IsOptional() @IsNumber() takeProfit?: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('orders')
export class OrdersController {
  // In-memory placeholder for the MVP scaffold; replace with simulator engine.
  private orders: Array<PlaceOrderDto & { id: string; status: string; placedAt: string }> = [];

  @Get()
  list() {
    return this.orders;
  }

  @Post()
  place(@Body() dto: PlaceOrderDto) {
    // TODO: Phase 4 — call risk engine, push to Kafka `orders.intent`
    const order = {
      ...dto,
      id: 'ord_' + Math.random().toString(36).slice(2, 10),
      status: 'WORKING',
      placedAt: new Date().toISOString(),
    };
    this.orders.push(order);
    return order;
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    const o = this.orders.find((x) => x.id === id);
    if (o) o.status = 'CANCELLED';
    return o ?? { id, status: 'NOT_FOUND' };
  }
}
