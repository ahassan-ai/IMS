import { Controller, Get, Res, Headers, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { register } from 'prom-client';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private configService: ConfigService) {}

  @Get()
  @ApiSecurity('apiKey')
  @ApiOperation({ summary: 'Get Prometheus metrics', description: 'Exposes Prometheus-format metrics for scraping. Requires X-API-Key header or JWT auth.' })
  @ApiResponse({ status: 200, description: 'Metrics returned in Prometheus text format' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMetrics(
    @Headers('x-api-key') apiKey: string,
    @Res() res: Response,
  ): Promise<void> {
    const validKey = this.configService.get<string>('METRICS_API_KEY');
    if (!validKey) {
      throw new UnauthorizedException('Metrics endpoint not configured');
    }
    if (apiKey !== validKey) {
      throw new UnauthorizedException('Invalid or missing API key');
    }
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  }
}
