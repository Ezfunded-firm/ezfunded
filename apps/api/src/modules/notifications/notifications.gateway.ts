import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: '/notifications',
})
export class NotificationsGateway {
  @WebSocketServer() server!: Server;
  emit(userId: string, event: any) { this.server.to(`user:${userId}`).emit('notification', event); }
}
