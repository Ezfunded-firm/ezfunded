import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { WatchlistsService } from '../watchlists/watchlists.service';
import {
  AddWatchlistItemInput,
  CreateWatchlistInput,
  RemoveWatchlistItemInput,
  RenameWatchlistInput,
  Watchlist,
  WatchlistItem,
} from './types';

type GqlContext = { req: Request };
const uid = (ctx: GqlContext) => (ctx.req.user as { id: string }).id;

@UseGuards(AuthGuard('jwt'))
@Resolver(() => Watchlist)
export class WatchlistsResolver {
  constructor(private wl: WatchlistsService) {}

  @Query(() => [Watchlist], { description: 'Watchlists for the current user. Three defaults are auto-seeded on first access.' })
  watchlists(@Context() ctx: GqlContext) {
    return this.wl.list(uid(ctx));
  }

  @Query(() => Watchlist, { nullable: true })
  async watchlist(@Args('id') id: string, @Context() ctx: GqlContext) {
    return this.wl.get(uid(ctx), id);
  }

  @Mutation(() => Watchlist)
  createWatchlist(@Args('input') input: CreateWatchlistInput, @Context() ctx: GqlContext) {
    return this.wl.create(uid(ctx), input.name);
  }

  @Mutation(() => Watchlist)
  renameWatchlist(@Args('input') input: RenameWatchlistInput, @Context() ctx: GqlContext) {
    return this.wl.rename(uid(ctx), input.id, input.name);
  }

  @Mutation(() => Boolean)
  async deleteWatchlist(@Args('id') id: string, @Context() ctx: GqlContext) {
    await this.wl.remove(uid(ctx), id);
    return true;
  }

  @Mutation(() => WatchlistItem)
  addWatchlistItem(@Args('input') input: AddWatchlistItemInput, @Context() ctx: GqlContext) {
    return this.wl.addInstrument(uid(ctx), input.watchlistId, input.instrumentToken);
  }

  @Mutation(() => Boolean)
  async removeWatchlistItem(@Args('input') input: RemoveWatchlistItemInput, @Context() ctx: GqlContext) {
    await this.wl.removeInstrument(uid(ctx), input.watchlistId, input.itemId);
    return true;
  }
}
