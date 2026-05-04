import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { AccountsService } from '../accounts/accounts.service';
import { OrdersService } from '../orders/orders.service';
import { TradingViewsService } from '../trading-views/trading-views.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  Account, ModifyOrderInput, Notification, Order, PlaceOrderInput, PlaceOrderResult,
  Position, Trade,
} from './trading-types';

type GqlContext = { req: Request };
const uid = (ctx: GqlContext) => (ctx.req.user as { id: string }).id;

/**
 * Single trading resolver covering account/order/position/trade/notification queries
 * and the corresponding mutations. Each handler is a thin pass-through to the existing
 * service layer so REST and GraphQL stay behaviourally identical — clients can adopt
 * either gradually.
 */
@UseGuards(AuthGuard('jwt'))
@Resolver()
export class TradingResolver {
  constructor(
    private accountsSvc: AccountsService,
    private ordersSvc: OrdersService,
    private viewsSvc: TradingViewsService,
    private notificationsSvc: NotificationsService,
  ) {}

  // ─────── accounts ───────

  @Query(() => [Account])
  async accounts(@Context() ctx: GqlContext) {
    return this.accountsSvc.list(uid(ctx)) as unknown as Account[];
  }

  @Query(() => Account, { nullable: true })
  async account(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    return this.accountsSvc.byId(uid(ctx), id) as unknown as Account | null;
  }

  // ─────── orders ───────

  @Query(() => [Order])
  async orders(
    @Context() ctx: GqlContext,
    @Args('accountId', { type: () => ID, nullable: true }) accountId?: string,
  ) {
    return this.ordersSvc.listForUser(uid(ctx), accountId) as unknown as Order[];
  }

  @Mutation(() => PlaceOrderResult)
  async placeOrder(@Args('input') input: PlaceOrderInput, @Context() ctx: GqlContext): Promise<PlaceOrderResult> {
    try {
      const order = await this.ordersSvc.place(uid(ctx), input);
      return { order: order as unknown as Order };
    } catch (e: any) {
      // OrdersService throws BadRequest with { rejectedOrderId, reason } on risk failures
      if (e instanceof BadRequestException) {
        const resp = e.getResponse() as any;
        if (resp?.rejectedOrderId) {
          return { rejectedOrderId: resp.rejectedOrderId, rejectionReason: resp.reason };
        }
      }
      throw e;
    }
  }

  @Mutation(() => Order)
  async modifyOrder(@Args('input') input: ModifyOrderInput, @Context() ctx: GqlContext) {
    const { id, ...patch } = input;
    return this.ordersSvc.modify(uid(ctx), id, patch) as unknown as Order;
  }

  @Mutation(() => Order)
  async cancelOrder(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    return this.ordersSvc.cancel(uid(ctx), id) as unknown as Order;
  }

  // ─────── positions ───────

  @Query(() => [Position])
  async positions(
    @Context() ctx: GqlContext,
    @Args('accountId', { type: () => ID, nullable: true }) accountId?: string,
    @Args('status', { nullable: true }) status?: 'OPEN' | 'CLOSED',
  ) {
    return this.viewsSvc.positions(uid(ctx), accountId, status) as unknown as Position[];
  }

  @Query(() => Position, { nullable: true })
  async position(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    return this.viewsSvc.positionById(uid(ctx), id) as unknown as Position | null;
  }

  @Mutation(() => Boolean)
  async closePosition(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    await this.ordersSvc.closePosition(uid(ctx), id);
    return true;
  }

  @Mutation(() => Boolean)
  async squareOffAccount(@Args('accountId', { type: () => ID }) accountId: string, @Context() ctx: GqlContext) {
    await this.ordersSvc.squareOffAccount(uid(ctx), accountId);
    return true;
  }

  // ─────── trades ───────

  @Query(() => [Trade])
  async trades(
    @Context() ctx: GqlContext,
    @Args('accountId', { type: () => ID, nullable: true }) accountId?: string,
  ) {
    return this.viewsSvc.trades(uid(ctx), accountId) as unknown as Trade[];
  }

  @Query(() => Trade, { nullable: true })
  async trade(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    return this.viewsSvc.tradeById(uid(ctx), id) as unknown as Trade | null;
  }

  // ─────── notifications ───────

  @Query(() => [Notification])
  async notifications(
    @Context() ctx: GqlContext,
    @Args('unreadOnly', { nullable: true, defaultValue: false }) unreadOnly = false,
  ) {
    return this.notificationsSvc.list(uid(ctx), unreadOnly) as unknown as Notification[];
  }

  @Query(() => Number, { name: 'unreadNotificationCount' })
  unreadCount(@Context() ctx: GqlContext) {
    return this.notificationsSvc.unreadCount(uid(ctx));
  }

  @Mutation(() => Boolean)
  async markNotificationRead(@Args('id', { type: () => ID }) id: string, @Context() ctx: GqlContext) {
    await this.notificationsSvc.markRead(uid(ctx), id);
    return true;
  }

  @Mutation(() => Boolean)
  async markAllNotificationsRead(@Context() ctx: GqlContext) {
    await this.notificationsSvc.markAllRead(uid(ctx));
    return true;
  }
}
