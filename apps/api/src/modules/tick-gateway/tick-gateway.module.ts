import { Module } from '@nestjs/common';
import { SmartApiService } from './smartapi.service';
import { TickGateway } from './tick.gateway';

@Module({
  providers: [SmartApiService, TickGateway],
  exports: [SmartApiService],
})
export class TickGatewayModule {}
