import { Module } from '@nestjs/common';
import { SystemService } from './system.service';
import { AdminSystemController } from './admin-system.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [SystemService],
  controllers: [AdminSystemController],
  exports: [SystemService],
})
export class SystemModule {}
