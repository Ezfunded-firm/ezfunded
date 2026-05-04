import { Injectable } from '@nestjs/common';
import { NotificationCategory } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService, private gateway: NotificationsGateway) {}

  async push(userId: string, category: NotificationCategory, title: string, body?: string, data?: any) {
    const n = await this.prisma.notification.create({ data: { userId, category, title, body, data: data ?? undefined, channel: 'IN_APP' } });
    this.gateway.emit(userId, n);
    return n;
  }

  list(userId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({ where: { userId, ...(unreadOnly ? { read: false } : {}) }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  unreadCount(userId: string) { return this.prisma.notification.count({ where: { userId, read: false } }); }

  async markRead(userId: string, id: string) {
    return this.prisma.notification.updateMany({ where: { id, userId }, data: { read: true, readAt: new Date() } });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true, readAt: new Date() } });
  }

  async broadcast(userIds: string[], category: NotificationCategory, title: string, body?: string) {
    const created = await this.prisma.notification.createMany({
      data: userIds.map((u) => ({ userId: u, category, title, body, channel: 'IN_APP' })),
    });
    for (const u of userIds) this.gateway.emit(u, { category, title, body, broadcast: true });
    return created;
  }

  prefs(userId: string) { return this.prisma.notificationPref.findMany({ where: { userId } }); }

  setPref(userId: string, category: NotificationCategory, channel: string, enabled: boolean) {
    return this.prisma.notificationPref.upsert({
      where: { userId_category_channel: { userId, category, channel } },
      create: { userId, category, channel, enabled }, update: { enabled },
    });
  }
}
