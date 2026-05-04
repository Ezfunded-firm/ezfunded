import { Module } from '@nestjs/common';
import { InstrumentsService } from './instruments.service';
import { InstrumentsController } from './instruments.controller';
import { AdminInstrumentsController } from './admin-instruments.controller';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';

@Module({
  imports: [AdminAuthModule],
  providers: [InstrumentsService],
  controllers: [InstrumentsController, AdminInstrumentsController],
  exports: [InstrumentsService],
})
export class InstrumentsModule {}
