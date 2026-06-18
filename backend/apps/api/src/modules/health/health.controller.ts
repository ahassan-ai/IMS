import { Controller, Get, Inject, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';
import { Public } from '../../common/decorators/public.decorator';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(DataSource) private readonly dataSource: DataSource,
    @Optional() @Inject('REDIS_CLIENT') private readonly redis?: Redis,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check service health', description: 'Returns database, Redis, and overall service health status' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is unhealthy' })
  async check() {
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

  @Public()
  @Get('liveness')
  @ApiOperation({ summary: 'Liveness probe', description: 'Simple endpoint for Kubernetes-style liveness checks' })
  @ApiResponse({ status: 200, description: 'Application is alive' })
  liveness() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('readiness')
  @ApiOperation({ summary: 'Readiness probe', description: 'Endpoint for Kubernetes-style readiness checks (checks database)' })
  @ApiResponse({ status: 200, description: 'Application is ready' })
  @ApiResponse({ status: 503, description: 'Application is not ready' })
  async readiness() {
    return this.check();
  }
}
