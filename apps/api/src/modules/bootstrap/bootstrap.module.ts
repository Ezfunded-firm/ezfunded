import { Module } from '@nestjs/common';
import { BootstrapService } from './bootstrap.service';
import { StockMasterModule } from '../stock-master/stock-master.module';

@Module({
  imports: [StockMasterModule],
  providers: [BootstrapService],
})
export class BootstrapModule {}
