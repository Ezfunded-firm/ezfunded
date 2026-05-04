import { Controller, Get, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS } from '../redis/redis.module';

@Controller('status')
export class StatusController {
  constructor(private prisma: PrismaService, @Inject(REDIS) private redis: Redis) {}

  @Get()
  async status() {
    const [dbOk, redisOk, latestTickKeys] = await Promise.all([
      this.prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false),
      this.redis.ping().then(() => true).catch(() => false),
      this.redis.keys('tick:*').then((k) => k.length).catch(() => 0),
    ]);
    const now = Date.now();
    let feedHealthy = false;
    if (latestTickKeys > 0) {
      const sample = await this.redis.get((await this.redis.keys('tick:*'))[0] ?? '');
      if (sample) {
        try { const t = JSON.parse(sample); feedHealthy = now - Number(t?.ts ?? 0) < 30_000; } catch {}
      }
    }
    return {
      ok: dbOk && redisOk,
      db: dbOk ? 'ok' : 'down',
      redis: redisOk ? 'ok' : 'down',
      tickFeed: feedHealthy ? 'ok' : (latestTickKeys > 0 ? 'stale' : 'no-data'),
      tickInstruments: latestTickKeys,
      time: new Date().toISOString(),
    };
  }
}
