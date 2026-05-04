import { Module } from '@nestjs/common';
import { LiveOpsService } from './live-ops.service';
import { AdminLiveOpsController } from './admin-live-ops.controller';
import { TickGatewayModule } from '../tick-gateway/tick-gateway.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [TickGatewayModule, AdminAuthModule],
  providers: [LiveOpsService],
  controllers: [AdminLiveOpsController],
})
export class LiveOpsModule {}
