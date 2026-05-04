import { Module } from '@nestjs/common';
import { PlansService } from './plans.service';
import { PlansController } from './plans.controller';
import { AdminPlansController } from './admin-plans.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [PlansService],
  controllers: [PlansController, AdminPlansController],
  exports: [PlansService],
})
export class PlansModule {}
