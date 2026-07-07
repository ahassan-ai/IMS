import { Module } from '@nestjs/common';
import { HealthModule } from '../health/health.module';
import { CacheModule } from '../cache/cache.module';
import { QueueModule } from '../queue/queue.module';
import { MetricsModule } from '../metrics/metrics.module';
import { SecretsModule } from '../secrets/secrets.module';
import { DomainEventEmitterModule } from '../event-emitter/event-emitter.module';
import { AdminBackupModule } from '../admin-backup/admin-backup.module';

@Module({
  imports: [
    HealthModule,
    CacheModule,
    QueueModule,
    MetricsModule,
    SecretsModule,
    DomainEventEmitterModule,
    AdminBackupModule,
  ],
  exports: [
    HealthModule,
    CacheModule,
    QueueModule,
    MetricsModule,
    SecretsModule,
    DomainEventEmitterModule,
  ],
})
export class InfrastructureDomainModule {}
