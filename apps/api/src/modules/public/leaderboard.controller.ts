import { Controller, Get, Query } from '@nestjs/common';
import { LeaderboardService, LeaderboardWindow } from './leaderboard.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private lb: LeaderboardService) {}

  @Get()
  top(@Query('window') window?: string, @Query('limit') limit?: string) {
    const w: LeaderboardWindow = window === 'week' || window === 'month' ? window : 'all';
    return this.lb.top(w, limit ? Math.min(100, Number(limit)) : 25);
  }
}
