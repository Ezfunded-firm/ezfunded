import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS } from '../redis/redis.module';

export type Tick = { token: string; ltp: number; ts: number; volume?: number };

@Injectable()
export class TickStateService {
  constructor(@Inject(REDIS) private redis: Redis) {}

  async setLatest(t: Tick) {
    await this.redis.set(`tick:${t.token}`, JSON.stringify(t), 'EX', 60);
  }

  async getLatest(token: string): Promise<Tick | null> {
    const v = await this.redis.get(`tick:${token}`);
    return v ? JSON.parse(v) : null;
  }
}
