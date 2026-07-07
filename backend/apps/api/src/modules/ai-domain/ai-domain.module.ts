import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { PredictiveAnalyticsModule } from '../predictive-analytics/predictive-analytics.module';

@Module({
  imports: [AiModule, PredictiveAnalyticsModule],
  exports: [AiModule, PredictiveAnalyticsModule],
})
export class AiDomainModule {}
