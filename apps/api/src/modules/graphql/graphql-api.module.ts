import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { InstrumentsModule } from '../instruments/instruments.module';
import { WatchlistsModule } from '../watchlists/watchlists.module';
import { InstrumentsResolver } from './instruments.resolver';
import { WatchlistsResolver } from './watchlists.resolver';

/**
 * Bundles all GraphQL resolvers behind a single feature module so AppModule only
 * imports one thing for the GraphQL surface. Add new resolvers here as they get
 * built (orders, accounts, payouts, etc.) — the existing REST controllers
 * continue to work in parallel.
 */
@Module({
  imports: [PassportModule, InstrumentsModule, WatchlistsModule],
  providers: [InstrumentsResolver, WatchlistsResolver],
})
export class GraphqlApiModule {}
