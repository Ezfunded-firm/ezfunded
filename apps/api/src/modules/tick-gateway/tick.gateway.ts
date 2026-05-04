import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SmartApiService } from './smartapi.service';
import { TickStateService } from './tick-state.service';

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: '/ticks',
})
export class TickGateway implements OnModuleInit {
  @WebSocketServer() server!: Server;

  constructor(private smart: SmartApiService, private state: TickStateService) {}

  onModuleInit() {
    this.smart.onTick(async (tick) => {
      await this.state.setLatest(tick);
      this.server.emit('tick', tick);
    });
  }
}
