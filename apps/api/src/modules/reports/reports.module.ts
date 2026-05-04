import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { AdminReportsController } from './admin-reports.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [ReportsService],
  controllers: [AdminReportsController],
})
export class ReportsModule {}
