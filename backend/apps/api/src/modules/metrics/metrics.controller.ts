import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { register } from 'prom-client';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'Get Prometheus metrics', description: 'Exposes Prometheus-format metrics for scraping' })
  @ApiResponse({ status: 200, description: 'Metrics returned in Prometheus text format' })
  async getMetrics(@Res() res: Response): Promise<void> {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  }
}
