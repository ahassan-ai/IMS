import { Injectable, Inject, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';

@Injectable()
export class HealthService {
  constructor(
    @Inject(DataSource) private readonly dataSource: DataSource,
    @Optional() @Inject('REDIS_CLIENT') private readonly redis?: Redis,
  ) {}

  async check(): Promise<{
    status: string;
    responseTimeMs: number;
    checks: Record<string, { status: string; responseTimeMs: number }>;
    timestamp?: string;
  }> {
    const checks: Record<string, { status: string; responseTimeMs: number }> = {};
    const overallStart = Date.now();

    const dbStart = Date.now();
    try {
      await this.dataSource.query('SELECT 1');
      checks.database = { status: 'up', responseTimeMs: Date.now() - dbStart };
    } catch {
      checks.database = { status: 'down', responseTimeMs: Date.now() - dbStart };
      return {
        status: 'error',
        responseTimeMs: Date.now() - overallStart,
        checks,
      };
    }

    if (this.redis) {
      const redisStart = Date.now();
      try {
        await this.redis.ping();
        checks.redis = { status: 'up', responseTimeMs: Date.now() - redisStart };
      } catch {
        checks.redis = { status: 'down', responseTimeMs: Date.now() - redisStart };
      }
    }

    return {
      status: 'ok',
      responseTimeMs: Date.now() - overallStart,
      checks,
      timestamp: new Date().toISOString(),
    };
  }

  liveness(): { status: string; timestamp: string } {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
