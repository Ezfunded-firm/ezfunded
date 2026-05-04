import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OtpModule } from './modules/otp/otp.module';
import { MailerModule } from './modules/mailer/mailer.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { RedisModule } from './modules/redis/redis.module';
import { TickGatewayModule } from './modules/tick-gateway/tick-gateway.module';
import { TradingModule } from './modules/trading/trading.module';
import { PayoutsModule } from './modules/payouts/payouts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    MailerModule,
    OtpModule,
    UsersModule,
    AuthModule,
    TickGatewayModule,
    TradingModule,
    PayoutsModule,
  ],
})
export class AppModule {}
