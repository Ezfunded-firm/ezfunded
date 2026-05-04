import { Module } from '@nestjs/common';
import { FraudService } from './fraud.service';
import { AdminFraudController } from './admin-fraud.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [FraudService],
  controllers: [AdminFraudController],
  exports: [FraudService],
})
export class FraudModule {}
