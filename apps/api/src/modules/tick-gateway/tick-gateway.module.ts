import { Module } from '@nestjs/common';
import { SmartApiService } from './smartapi.service';
import { TickGateway } from './tick.gateway';
import { TickStateService } from './tick-state.service';

@Module({
  providers: [SmartApiService, TickGateway, TickStateService],
  exports: [SmartApiService, TickStateService],
})
export class TickGatewayModule {}
