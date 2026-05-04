import { Module } from '@nestjs/common';
import { StockMasterService } from './stock-master.service';
import { AdminStockMasterController } from './admin-stock-master.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [StockMasterService],
  controllers: [AdminStockMasterController],
  exports: [StockMasterService],
})
export class StockMasterModule {}
