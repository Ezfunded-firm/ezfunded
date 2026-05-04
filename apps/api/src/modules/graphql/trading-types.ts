import { Field, Float, ID, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import {
  AccountPhase, AccountStatus, NotificationCategory, OrderSide, OrderStatus, OrderType, PositionStatus,
} from '@prisma/client';

// Enums — registered with the GraphQL schema so they show up as proper enum types
registerEnumType(OrderSide, { name: 'OrderSide' });
registerEnumType(OrderType, { name: 'OrderType' });
registerEnumType(OrderStatus, { name: 'OrderStatus' });
registerEnumType(PositionStatus, { name: 'PositionStatus' });
registerEnumType(AccountPhase, { name: 'AccountPhase' });
registerEnumType(AccountStatus, { name: 'AccountStatus' });
registerEnumType(NotificationCategory, { name: 'NotificationCategory' });

@ObjectType()
export class PlanSummary {
  @Field() code!: string;
  @Field() name!: string;
  @Field() accountSizeInr!: string; // BigInt → string for safety
  @Field(() => Int) splitPctTrader!: number;
}

@ObjectType()
export class Account {
  @Field(() => ID) id!: string;
  @Field(() => AccountPhase) phase!: AccountPhase;
  @Field(() => Int) step!: number;
  @Field(() => AccountStatus) status!: AccountStatus;
  @Field() balanceInr!: string;
  @Field() equityInr!: string;
  @Field() peakEquityInr!: string;
  @Field() maxDdUsedPct!: string;
  @Field() dailyDdUsedPct!: string;
  @Field(() => Int) daysTraded!: number;
  @Field() totalProfit!: string;
  @Field(() => Date, { nullable: true }) startedAt?: Date | null;
  @Field(() => Date, { nullable: true }) endsAt?: Date | null;
  @Field(() => Date, { nullable: true }) breachedAt?: Date | null;
  @Field({ nullable: true }) breachReason?: string | null;
  @Field(() => PlanSummary, { nullable: true }) plan?: PlanSummary | null;
}

@ObjectType()
export class Order {
  @Field(() => ID) id!: string;
  @Field() accountId!: string;
  @Field() instrumentToken!: string;
  @Field() symbol!: string;
  @Field(() => OrderSide) side!: OrderSide;
  @Field(() => OrderType) type!: OrderType;
  @Field(() => Int) qty!: number;
  @Field(() => Int) filledQty!: number;
  @Field({ nullable: true }) price?: string | null;
  @Field({ nullable: true }) triggerPrice?: string | null;
  @Field() stopLoss!: string;
  @Field({ nullable: true }) takeProfit?: string | null;
  @Field(() => OrderStatus) status!: OrderStatus;
  @Field({ nullable: true }) rejectionReason?: string | null;
  @Field(() => Date) placedAt!: Date;
  @Field(() => Date, { nullable: true }) filledAt?: Date | null;
  @Field({ nullable: true }) filledPrice?: string | null;
  @Field(() => Int, { nullable: true }) slippageBps?: number | null;
  @Field(() => Int) modificationCount!: number;
}

@ObjectType()
export class Position {
  @Field(() => ID) id!: string;
  @Field() accountId!: string;
  @Field() instrumentToken!: string;
  @Field() symbol!: string;
  @Field(() => OrderSide) side!: OrderSide;
  @Field(() => Int) qty!: number;
  @Field() avgPrice!: string;
  @Field({ nullable: true }) stopLoss?: string | null;
  @Field({ nullable: true }) takeProfit?: string | null;
  @Field() realizedPnl!: string;
  @Field(() => PositionStatus) status!: PositionStatus;
  @Field(() => Date) openedAt!: Date;
  @Field(() => Date, { nullable: true }) closedAt?: Date | null;
}

@ObjectType()
export class Trade {
  @Field(() => ID) id!: string;
  @Field() accountId!: string;
  @Field() orderId!: string;
  @Field() instrumentToken!: string;
  @Field() symbol!: string;
  @Field(() => OrderSide) side!: OrderSide;
  @Field(() => Int) qty!: number;
  @Field() price!: string;
  @Field() pnl!: string;
  @Field(() => Int) slippageBps!: number;
  @Field(() => Int) latencyMs!: number;
  @Field(() => Date) executedAt!: Date;
}

@ObjectType()
export class Notification {
  @Field(() => ID) id!: string;
  @Field(() => NotificationCategory) category!: NotificationCategory;
  @Field() title!: string;
  @Field({ nullable: true }) body?: string | null;
  @Field() channel!: string;
  @Field() read!: boolean;
  @Field(() => Date, { nullable: true }) readAt?: Date | null;
  @Field(() => Date) createdAt!: Date;
}

// ─────── Inputs ───────

@InputType()
export class PlaceOrderInput {
  @Field(() => ID) accountId!: string;
  @Field() instrumentToken!: string;
  @Field(() => OrderSide) side!: OrderSide;
  @Field(() => OrderType) type!: OrderType;
  @Field(() => Int) qty!: number;
  @Field(() => Float, { nullable: true }) price?: number;
  @Field(() => Float, { nullable: true }) triggerPrice?: number;
  @Field(() => Float) stopLoss!: number;
  @Field(() => Float, { nullable: true }) takeProfit?: number;
}

@InputType()
export class ModifyOrderInput {
  @Field(() => ID) id!: string;
  @Field(() => Float, { nullable: true }) price?: number;
  @Field(() => Float, { nullable: true }) triggerPrice?: number;
  @Field(() => Int, { nullable: true }) qty?: number;
  @Field(() => Float, { nullable: true }) stopLoss?: number;
  @Field(() => Float, { nullable: true }) takeProfit?: number;
}

@ObjectType()
export class PlaceOrderResult {
  @Field(() => Order, { nullable: true }) order?: Order | null;
  @Field({ nullable: true }) rejectionReason?: string | null;
  @Field({ nullable: true }) rejectedOrderId?: string | null;
}
