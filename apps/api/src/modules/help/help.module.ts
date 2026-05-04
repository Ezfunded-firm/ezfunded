import { Module } from '@nestjs/common';
import { HelpService } from './help.service';
import { HelpController } from './help.controller';
import { AdminHelpController } from './admin-help.controller';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { AdminTicketsController } from './admin-tickets.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [HelpService, TicketsService],
  controllers: [HelpController, AdminHelpController, TicketsController, AdminTicketsController],
})
export class HelpModule {}
