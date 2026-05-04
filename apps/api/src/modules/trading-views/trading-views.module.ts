import { Module } from '@nestjs/common';
import { PositionsController } from './positions.controller';
import { TradesController } from './trades.controller';
import { TradingViewsService } from './trading-views.service';
import { OrdersModule } from '../orders/orders.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { AdminTradesController } from './admin-trades.controller';

@Module({
  imports: [OrdersModule, AdminAuthModule],
  providers: [TradingViewsService],
  controllers: [PositionsController, TradesController, AdminTradesController],
})
export class TradingViewsModule {}
