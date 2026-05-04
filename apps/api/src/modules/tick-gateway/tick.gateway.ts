import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SmartApiService } from './smartapi.service';

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: '/ticks',
})
export class TickGateway implements OnModuleInit {
  @WebSocketServer() server!: Server;

  constructor(private smart: SmartApiService) {}

  onModuleInit() {
    this.smart.onTick((tick) => {
      this.server.emit('tick', tick);
    });
  }
}
