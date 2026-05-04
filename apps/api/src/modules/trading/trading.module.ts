import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { PositionsController } from './positions.controller';

@Module({
  controllers: [OrdersController, PositionsController],
})
export class TradingModule {}
