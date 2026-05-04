import { Module } from '@nestjs/common';
import { SuspensionsService } from './suspensions.service';
import { AdminSuspensionsController } from './admin-suspensions.controller';
import { SuspensionsController } from './suspensions.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [SuspensionsService],
  controllers: [AdminSuspensionsController, SuspensionsController],
  exports: [SuspensionsService],
})
export class SuspensionsModule {}
