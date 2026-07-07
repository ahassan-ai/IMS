import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import Redis from 'ioredis';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

const redisProvider = {
  provide: 'REDIS_CLIENT',
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const redisUrl = configService.get<string>('REDIS_URL');
    if (!redisUrl) {
      Logger.warn('REDIS_URL not set — Redis health check disabled', 'HealthModule');
      return null;
    }
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: null,
      retryStrategy: () => null,
    });
    client.connect().catch(() => {
      Logger.warn('Redis connection failed — health check will report down', 'HealthModule');
    });
    return client;
  },
};

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([])],
  controllers: [HealthController],
  providers: [redisProvider, HealthService],
})
export class HealthModule {}
