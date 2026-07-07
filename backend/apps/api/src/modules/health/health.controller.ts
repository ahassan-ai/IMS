import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check service health', description: 'Returns database, Redis, and overall service health status' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is unhealthy' })
  async check() {
    const result = await this.healthService.check();
    if (result.status === 'error') {
      throw new HttpException(result, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return result;
  }

  @Public()
  @Get('liveness')
  @ApiOperation({ summary: 'Liveness probe', description: 'Simple endpoint for Kubernetes-style liveness checks' })
  @ApiResponse({ status: 200, description: 'Application is alive' })
  liveness() {
    return this.healthService.liveness();
  }

  @Public()
  @Get('readiness')
  @ApiOperation({ summary: 'Readiness probe', description: 'Endpoint for Kubernetes-style readiness checks (checks database)' })
  @ApiResponse({ status: 200, description: 'Application is ready' })
  @ApiResponse({ status: 503, description: 'Application is not ready' })
  async readiness() {
    const result = await this.healthService.check();
    if (result.status === 'error') {
      throw new HttpException(result, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return result;
  }
}
