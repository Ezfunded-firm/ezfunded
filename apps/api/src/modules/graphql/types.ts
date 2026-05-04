import { Field, ID, Int, Float, ObjectType, InputType } from '@nestjs/graphql';

@ObjectType()
export class Instrument {
  @Field(() => ID) token!: string;
  @Field() symbol!: string;
  @Field({ nullable: true }) name?: string | null;
  @Field() exchange!: string;
  @Field() segment!: string;
  @Field() instrumentType!: string;
  @Field(() => Int) lotSize!: number;
  @Field(() => Float) tickSize!: number;
  @Field({ nullable: true }) optionType?: string | null;
  @Field(() => Float, { nullable: true }) strike?: number | null;
  @Field(() => Date, { nullable: true }) expiry?: Date | null;
  @Field() whitelisted!: boolean;
}

@ObjectType()
export class InstrumentsPage {
  @Field(() => [Instrument]) rows!: Instrument[];
  @Field(() => Int) total!: number;
  @Field(() => Int) limit!: number;
  @Field(() => Int) offset!: number;
}

@ObjectType()
export class WatchlistItem {
  @Field(() => ID) id!: string;
  @Field() instrumentToken!: string;
  @Field(() => Int) sortOrder!: number;
  @Field(() => Instrument) instrument!: Instrument;
}

@ObjectType()
export class Watchlist {
  @Field(() => ID) id!: string;
  @Field() name!: string;
  @Field(() => Int) sortOrder!: number;
  @Field(() => Date) createdAt!: Date;
  @Field(() => [WatchlistItem]) items!: WatchlistItem[];
}

@InputType()
export class CreateWatchlistInput {
  @Field() name!: string;
}

@InputType()
export class RenameWatchlistInput {
  @Field(() => ID) id!: string;
  @Field() name!: string;
}

@InputType()
export class AddWatchlistItemInput {
  @Field(() => ID) watchlistId!: string;
  @Field() instrumentToken!: string;
}

@InputType()
export class RemoveWatchlistItemInput {
  @Field(() => ID) watchlistId!: string;
  @Field(() => ID) itemId!: string;
}

@ObjectType()
export class IndexQuote {
  @Field() token!: string;
  @Field() symbol!: string;
  @Field() exchange!: string;
  @Field({ nullable: true }) name?: string | null;
}
