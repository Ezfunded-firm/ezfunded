import { Module } from '@nestjs/common';
import { AdminTeamService } from './admin-team.service';
import { AdminTeamController } from './admin-team.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [AdminTeamService],
  controllers: [AdminTeamController],
  exports: [AdminTeamService],
})
export class AdminTeamModule {}
