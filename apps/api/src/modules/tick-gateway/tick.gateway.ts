import { OnModuleInit } from '@nestjs/common';
import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SmartApiService } from './smartapi.service';
import { TickStateService } from './tick-state.service';
import { PrismaService } from '../prisma/prisma.service';

const NSE_CASH = 1;
const NFO_FNO = 2;
const BSE_CASH = 3;
const MCX_FNO = 5;

function exchangeTypeFor(exchange?: string): number {
  if (!exchange) return NSE_CASH;
  const x = exchange.toUpperCase();
  if (x === 'NFO' || x === 'BFO') return NFO_FNO;
  if (x === 'BSE') return BSE_CASH;
  if (x === 'MCX') return MCX_FNO;
  return NSE_CASH;
}

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000', credentials: true },
  namespace: '/ticks',
})
export class TickGateway implements OnModuleInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(private smart: SmartApiService, private state: TickStateService, private prisma: PrismaService) {}

  onModuleInit() {
    this.smart.onTick(async (tick) => {
      await this.state.setLatest(tick);
      this.server.emit('tick', tick);
    });
  }

  handleConnection(client: Socket) {
    // hand the client the most recent ticks for default-subscribed indices, so the UI doesn't show "—" for too long
    void this.replayLatestForDefaults(client);
  }

  private async replayLatestForDefaults(client: Socket) {
    // NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, INDIAVIX, SENSEX, BANKEX
    const tokens = ['99926000', '99926009', '99926037', '99926074', '99926017', '99919000', '99919012'];
    for (const t of tokens) {
      const last = await this.state.getLatest(t);
      if (last) client.emit('tick', last);
    }
  }

  handleDisconnect() { /* nothing to clean — subscriptions are deduped at SmartAPI level */ }

  /** Client asks: please make sure these tokens are streaming. We look up exchanges from instrument master. */
  @SubscribeMessage('subscribe')
  async onSubscribe(
    @MessageBody() body: { tokens: string[] },
    @ConnectedSocket() client: Socket,
  ) {
    const tokens = (body?.tokens ?? []).filter(Boolean).slice(0, 50);
    if (!tokens.length) return { ok: false };
    const insts = await this.prisma.instrument.findMany({
      where: { token: { in: tokens } }, select: { token: true, exchange: true },
    });
    const grouped = new Map<number, string[]>();
    for (const i of insts) {
      const x = exchangeTypeFor(i.exchange);
      const arr = grouped.get(x) ?? [];
      arr.push(i.token); grouped.set(x, arr);
    }
    // tokens not found in master fall back to NSE cash (works for index tokens 999...)
    const found = new Set(insts.map((i) => i.token));
    const fallback = tokens.filter((t) => !found.has(t));
    if (fallback.length) {
      const arr = grouped.get(NSE_CASH) ?? [];
      arr.push(...fallback); grouped.set(NSE_CASH, arr);
    }
    grouped.forEach((toks, exchType) => this.smart.subscribe(exchType, toks));

    // immediately replay the latest cached tick (if any) so the UI populates without waiting for the next tick
    for (const t of tokens) {
      const last = await this.state.getLatest(t);
      if (last) client.emit('tick', last);
    }
    return { ok: true, count: tokens.length };
  }
}
