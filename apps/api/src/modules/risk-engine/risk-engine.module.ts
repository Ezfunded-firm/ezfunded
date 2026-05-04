import { Module } from '@nestjs/common';
import { RiskEngineService } from './risk-engine.service';
import { BreachMonitorService } from './breach-monitor.service';
import { RulesModule } from '../rules/rules.module';

@Module({
  imports: [RulesModule],
  providers: [RiskEngineService, BreachMonitorService],
  exports: [RiskEngineService],
})
export class RiskEngineModule {}
