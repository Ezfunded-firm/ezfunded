import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { InstrumentsModule } from '../instruments/instruments.module';
import { WatchlistsModule } from '../watchlists/watchlists.module';
import { AccountsModule } from '../accounts/accounts.module';
import { OrdersModule } from '../orders/orders.module';
import { TradingViewsModule } from '../trading-views/trading-views.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { InstrumentsResolver } from './instruments.resolver';
import { WatchlistsResolver } from './watchlists.resolver';
import { TradingResolver } from './trading.resolver';

/**
 * Bundles all GraphQL resolvers behind a single feature module so AppModule only
 * imports one thing for the GraphQL surface. The existing REST controllers
 * continue to work in parallel — resolvers are thin pass-throughs to the same services.
 */
@Module({
  imports: [
    PassportModule,
    InstrumentsModule, WatchlistsModule,
    AccountsModule, OrdersModule, TradingViewsModule, NotificationsModule,
  ],
  providers: [InstrumentsResolver, WatchlistsResolver, TradingResolver],
})
export class GraphqlApiModule {}
