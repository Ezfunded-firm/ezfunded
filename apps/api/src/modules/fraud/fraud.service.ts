import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, page } from '../../common/pagination.dto';

@Injectable()
export class FraudService {
  constructor(private prisma: PrismaService) {}

  async dashboard() {
    const [highRisk, ipClusters, deviceClusters, suspensions, openSuspensions, breachedAccounts, totalUsers] = await this.prisma.$transaction([
      this.prisma.riskScore.count({ where: { score: { gte: 70 } } }),
      this.prisma.ipCluster.count(),
      this.prisma.deviceCluster.count(),
      this.prisma.suspension.count(),
      this.prisma.suspension.count({ where: { status: 'ACTIVE' } }),
      this.prisma.tradingAccount.count({ where: { status: 'BREACHED' } }),
      this.prisma.user.count(),
    ]);
    return { highRisk, ipClusters, deviceClusters, suspensions, openSuspensions, breachedAccounts, totalUsers };
  }

  async listRisk(p: PaginationDto, min = 0) {
    const where = { score: { gte: min } };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.riskScore.findMany({
        where, take: p.limit, skip: p.offset,
        orderBy: { score: 'desc' },
      }),
      this.prisma.riskScore.count({ where }),
    ]);
    // join user emails
    const userIds = rows.map((r) => r.userId);
    const users = await this.prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, email: true, name: true, status: true } });
    const map = new Map(users.map((u) => [u.id, u]));
    return page(rows.map((r) => ({ ...r, user: map.get(r.userId) ?? null })), total, p);
  }

  async listIpClusters(p: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.ipCluster.findMany({ take: p.limit, skip: p.offset, orderBy: { detectedAt: 'desc' } }),
      this.prisma.ipCluster.count(),
    ]);
    return page(rows, total, p);
  }

  async ipClusterById(id: string) {
    const c = await this.prisma.ipCluster.findUnique({ where: { id } });
    if (!c) throw new NotFoundException();
    return c;
  }

  async listDeviceClusters(p: PaginationDto) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.deviceCluster.findMany({ take: p.limit, skip: p.offset, orderBy: { detectedAt: 'desc' } }),
      this.prisma.deviceCluster.count(),
    ]);
    return page(rows, total, p);
  }

  async deviceClusterById(id: string) {
    const c = await this.prisma.deviceCluster.findUnique({ where: { id } });
    if (!c) throw new NotFoundException();
    return c;
  }

  /** Identity overlap: users sharing the same PAN, Aadhaar, or bank-account hash. */
  async identityOverlap(p: PaginationDto) {
    const groups = await this.prisma.$queryRaw<{ kind: string; hash: string; user_ids: string[] }[]>`
      SELECT 'pan' AS kind, "panHash" AS hash, array_agg("userId") AS user_ids
      FROM "KycRecord"
      WHERE "panHash" IS NOT NULL
      GROUP BY "panHash"
      HAVING COUNT(*) > 1
      UNION ALL
      SELECT 'aadhaar' AS kind, "aadhaarHash" AS hash, array_agg("userId") AS user_ids
      FROM "KycRecord"
      WHERE "aadhaarHash" IS NOT NULL
      GROUP BY "aadhaarHash"
      HAVING COUNT(*) > 1
      LIMIT ${p.limit} OFFSET ${p.offset}
    `;
    return { rows: groups };
  }

  async recompute(userId: string, signals?: any) {
    const now = new Date();
    const score = Math.min(100, Math.max(0, signals?.score ?? 0));
    return this.prisma.riskScore.upsert({
      where: { userId },
      create: { userId, score, signals: signals ?? {}, computedAt: now },
      update: { score, signals: signals ?? {}, computedAt: now },
    });
  }
}
