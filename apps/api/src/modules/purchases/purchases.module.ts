import { Module } from '@nestjs/common';
import { PurchasesService } from './purchases.service';
import { PurchasesController } from './purchases.controller';
import { AdminPurchasesController } from './admin-purchases.controller';
import { RazorpayService } from './razorpay.service';
import { RazorpayWebhookController } from './razorpay-webhook.controller';
import { CouponsModule } from '../coupons/coupons.module';
import { PlansModule } from '../plans/plans.module';
import { AccountsModule } from '../accounts/accounts.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [CouponsModule, PlansModule, AccountsModule, AdminAuthModule],
  providers: [PurchasesService, RazorpayService],
  controllers: [PurchasesController, AdminPurchasesController, RazorpayWebhookController],
  exports: [PurchasesService, RazorpayService],
})
export class PurchasesModule {}
