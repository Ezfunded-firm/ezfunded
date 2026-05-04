import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { GraphqlApiModule } from './modules/graphql/graphql-api.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OtpModule } from './modules/otp/otp.module';
import { MailerModule } from './modules/mailer/mailer.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { RedisModule } from './modules/redis/redis.module';
import { TickGatewayModule } from './modules/tick-gateway/tick-gateway.module';
import { AdminAuthModule } from './modules/admin-auth/admin-auth.module';
import { KycModule } from './modules/kyc/kyc.module';
import { PlansModule } from './modules/plans/plans.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { RulesModule } from './modules/rules/rules.module';
import { InstrumentsModule } from './modules/instruments/instruments.module';
import { WatchlistsModule } from './modules/watchlists/watchlists.module';
import { PurchasesModule } from './modules/purchases/purchases.module';
import { AccountsModule } from './modules/accounts/accounts.module';
import { OrdersModule } from './modules/orders/orders.module';
import { TradingViewsModule } from './modules/trading-views/trading-views.module';
import { PayoutsModule } from './modules/payouts/payouts.module';
import { SuspensionsModule } from './modules/suspensions/suspensions.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AnnouncementsModule } from './modules/announcements/announcements.module';
import { HelpModule } from './modules/help/help.module';
import { SystemModule } from './modules/system/system.module';
import { AuditModule } from './modules/audit/audit.module';
import { AdminTeamModule } from './modules/admin-team/admin-team.module';
import { BootstrapModule } from './modules/bootstrap/bootstrap.module';
import { RiskEngineModule } from './modules/risk-engine/risk-engine.module';
import { StockMasterModule } from './modules/stock-master/stock-master.module';
import { MfaModule } from './modules/mfa/mfa.module';
import { BanksModule } from './modules/banks/banks.module';
import { PublicModule } from './modules/public/public.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { FraudModule } from './modules/fraud/fraud.module';
import { ReportsModule } from './modules/reports/reports.module';
import { LiveOpsModule } from './modules/live-ops/live-ops.module';
import { AuditInterceptor } from './common/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: process.env.NODE_ENV !== 'production',
      introspection: process.env.NODE_ENV !== 'production',
      context: ({ req, res }: { req: any; res: any }) => ({ req, res }),
    }),
    GraphqlApiModule,
    PrismaModule, RedisModule, MailerModule, OtpModule,
    AuthModule, UsersModule, MfaModule, BanksModule, AdminAuthModule, AdminTeamModule,
    KycModule, PlansModule, CouponsModule, RulesModule,
    InstrumentsModule, WatchlistsModule, StockMasterModule,
    PurchasesModule, AccountsModule,
    TickGatewayModule, RiskEngineModule, OrdersModule, TradingViewsModule,
    PayoutsModule, SuspensionsModule,
    NotificationsModule, AnnouncementsModule, HelpModule, PublicModule,
    SystemModule, AuditModule,
    AnalyticsModule, FraudModule, ReportsModule, LiveOpsModule,
    BootstrapModule,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
