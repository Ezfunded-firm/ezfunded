import { Module } from '@nestjs/common';
import { PayoutsService } from './payouts.service';
import { PayoutsController } from './payouts.controller';
import { AdminPayoutsController } from './admin-payouts.controller';
import { PurchasesModule } from '../purchases/purchases.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [PurchasesModule, AdminAuthModule],
  providers: [PayoutsService],
  controllers: [PayoutsController, AdminPayoutsController],
  exports: [PayoutsService],
})
export class PayoutsModule {}
