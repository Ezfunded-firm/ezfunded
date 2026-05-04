import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WatchlistsService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.watchlist.findMany({
      where: { userId }, orderBy: { sortOrder: 'asc' },
      include: { items: { include: { instrument: true }, orderBy: { sortOrder: 'asc' } } },
    });
  }

  get(userId: string, id: string) {
    return this.prisma.watchlist.findFirst({
      where: { id, userId },
      include: { items: { include: { instrument: true }, orderBy: { sortOrder: 'asc' } } },
    });
  }

  create(userId: string, name: string) {
    return this.prisma.watchlist.create({ data: { userId, name } });
  }

  async rename(userId: string, id: string, name: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id, userId } });
    if (!w) throw new NotFoundException();
    return this.prisma.watchlist.update({ where: { id }, data: { name } });
  }

  async remove(userId: string, id: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id, userId } });
    if (!w) throw new NotFoundException();
    return this.prisma.watchlist.delete({ where: { id } });
  }

  async addInstrument(userId: string, watchlistId: string, instrumentToken: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!w) throw new ForbiddenException();
    return this.prisma.watchlistItem.create({ data: { watchlistId, instrumentToken } });
  }

  async removeInstrument(userId: string, watchlistId: string, itemId: string) {
    const w = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!w) throw new ForbiddenException();
    return this.prisma.watchlistItem.delete({ where: { id: itemId } });
  }
}
