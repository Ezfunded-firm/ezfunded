import { Module } from '@nestjs/common';
import { RulesService } from './rules.service';
import { AdminRulesController } from './admin-rules.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [RulesService],
  controllers: [AdminRulesController],
  exports: [RulesService],
})
export class RulesModule {}
