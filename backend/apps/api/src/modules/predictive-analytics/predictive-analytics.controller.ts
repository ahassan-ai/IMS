import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PredictiveAnalyticsService } from './predictive-analytics.service';
import { ForecastNcrTrendsDto, DetectNcrAnomaliesDto, DepartmentRiskPredictionDto } from './dto/predictive.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Predictive Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('predictive-analytics')
export class PredictiveAnalyticsController {
  constructor(private service: PredictiveAnalyticsService) {}

  @Get('trends')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get historical NCR trend analysis' })
  getTrends(@Query() dto: ForecastNcrTrendsDto) {
    return this.service.getTrendAnalysis(dto);
  }

  @Get('forecast')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Forecast NCR trends using linear regression' })
  @ApiResponse({ status: 200, description: 'Forecast data with confidence intervals' })
  getForecast(@Query() dto: ForecastNcrTrendsDto) {
    return this.service.forecastNcrTrends(dto);
  }

  @Get('anomalies')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Detect anomalies in NCR data using statistical analysis' })
  @ApiResponse({ status: 200, description: 'Anomaly detection results with z-score analysis' })
  getAnomalies(@Query() dto: DetectNcrAnomaliesDto) {
    return this.service.detectAnomalies(dto);
  }

  @Get('department-risks')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Predict department risk scores based on quality data' })
  @ApiResponse({ status: 200, description: 'Department risk predictions with factor analysis' })
  getDepartmentRisks(@Query() dto: DepartmentRiskPredictionDto) {
    return this.service.predictDepartmentRisks(dto);
  }
}
