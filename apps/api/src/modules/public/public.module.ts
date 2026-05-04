import { Module } from '@nestjs/common';
import { LeaderboardController } from './leaderboard.controller';
import { StatusController } from './status.controller';
import { LeaderboardService } from './leaderboard.service';

@Module({
  providers: [LeaderboardService],
  controllers: [LeaderboardController, StatusController],
})
export class PublicModule {}
