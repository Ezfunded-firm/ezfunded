import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SystemService {
  constructor(private prisma: PrismaService) {}

  listConfig() { return this.prisma.systemConfig.findMany(); }
  getConfig(key: string) { return this.prisma.systemConfig.findUnique({ where: { key } }); }
  setConfig(key: string, value: any, adminId?: string) {
    return this.prisma.systemConfig.upsert({ where: { key }, create: { key, value, updatedById: adminId }, update: { value, updatedById: adminId } });
  }
  removeConfig(key: string) { return this.prisma.systemConfig.delete({ where: { key } }); }

  listFlags() { return this.prisma.featureFlag.findMany(); }
  setFlag(key: string, enabled: boolean, audience: string, meta?: any) {
    return this.prisma.featureFlag.upsert({ where: { key }, create: { key, enabled, audience, meta }, update: { enabled, audience, meta } });
  }
  removeFlag(key: string) { return this.prisma.featureFlag.delete({ where: { key } }); }
}
