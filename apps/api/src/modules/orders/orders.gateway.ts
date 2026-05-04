import { Order, Trade } from '@prisma/client';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: '/orders',
})
export class OrdersFanoutGateway {
  @WebSocketServer() server!: Server;

  emitFill(accountId: string, order: Order, trade: Trade) {
    this.server.to(`acct:${accountId}`).emit('fill', { order, trade });
  }
  emitPositionClosed(accountId: string, positionId: string, trigger: string, pnl: number) {
    this.server.to(`acct:${accountId}`).emit('positionClosed', { positionId, trigger, pnl });
  }
  emitReject(accountId: string, order: any, reason: string) {
    this.server.to(`acct:${accountId}`).emit('reject', { order, reason });
  }
}
