import { Module, Global, OnModuleInit, Logger } from '@nestjs/common';
import { collectDefaultMetrics, register } from 'prom-client';
import { MetricsController } from './metrics.controller';

@Global()
@Module({
  controllers: [MetricsController],
})
export class MetricsModule implements OnModuleInit {
  private readonly logger = new Logger(MetricsModule.name);

  onModuleInit(): void {
    try {
      collectDefaultMetrics({ register });
      this.logger.log('Default Prometheus metrics registered');
    } catch (err: unknown) {
      if ((err as { message?: string }).message?.includes('already been registered')) {
        this.logger.warn('Prometheus metrics already registered, skipping');
      } else {
        this.logger.error('Failed to register Prometheus metrics', (err as { stack?: string }).stack);
      }
    }
  }
}
