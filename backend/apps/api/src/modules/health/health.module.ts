import { Module, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import Redis from 'ioredis';
import { HealthController } from './health.controller';

const redisProvider = {
  provide: 'REDIS_CLIENT',
  useFactory: () => {
    const redisUrl = process.env.REDIS_URL;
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
  imports: [TypeOrmModule.forFeature([])],
  controllers: [HealthController],
  providers: [redisProvider],
})
export class HealthModule {}
