import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { AdminOrdersController } from './admin-orders.controller';
import { SimulatorService } from './simulator.service';
import { OrdersFanoutGateway } from './orders.gateway';
import { RiskEngineModule } from '../risk-engine/risk-engine.module';
import { TickGatewayModule } from '../tick-gateway/tick-gateway.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [RiskEngineModule, TickGatewayModule, AdminAuthModule],
  providers: [OrdersService, SimulatorService, OrdersFanoutGateway],
  controllers: [OrdersController, AdminOrdersController],
  exports: [OrdersService, SimulatorService],
})
export class OrdersModule {}
