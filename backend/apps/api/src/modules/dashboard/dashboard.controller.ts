import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Get dashboard KPIs' })
  @ApiResponse({ status: 200, description: 'KPIs retrieved' })
  getKpis() {
    return this.dashboardService.getKpis();
  }

  @Get('audit-progress')
  @ApiOperation({ summary: 'Get audit progress data' })
  @ApiResponse({ status: 200, description: 'Audit progress retrieved' })
  getAuditProgress() {
    return this.dashboardService.getAuditProgress();
  }

  @Get('findings-summary')
  @ApiOperation({ summary: 'Get findings summary' })
  @ApiResponse({ status: 200, description: 'Findings summary retrieved' })
  getFindingsSummary() {
    return this.dashboardService.getFindingsSummary();
  }

  @Get('overdue-items')
  @ApiOperation({ summary: 'Get overdue items' })
  @ApiResponse({ status: 200, description: 'Overdue items retrieved' })
  getOverdueItems() {
    return this.dashboardService.getOverdueItems();
  }

  @Get('department-performance')
  @ApiOperation({ summary: 'Get department performance data' })
  @ApiResponse({ status: 200, description: 'Department performance retrieved' })
  getDepartmentPerformance() {
    return this.dashboardService.getDepartmentPerformance();
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get trend data' })
  @ApiResponse({ status: 200, description: 'Trend data retrieved' })
  @ApiQuery({ name: 'period', required: false, enum: ['quarterly', 'yearly'] })
  getTrends(@Query('period') period?: 'quarterly' | 'yearly') {
    return this.dashboardService.getTrends(period);
  }

  @Get('clause-heatmap')
  @ApiOperation({ summary: 'Get clause heatmap data' })
  @ApiResponse({ status: 200, description: 'Clause heatmap retrieved' })
  getClauseHeatmap() {
    return this.dashboardService.getClauseHeatmap();
  }

  @Get('calendar')
  @ApiOperation({ summary: 'Get calendar data' })
  @ApiResponse({ status: 200, description: 'Calendar data retrieved' })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  getCalendar(@Query('from') from?: string, @Query('to') to?: string) {
    return this.dashboardService.getCalendar(from, to);
  }

  @Get('risk-heatmap')
  @ApiOperation({ summary: 'Get risk heatmap data' })
  @ApiResponse({ status: 200, description: 'Risk heatmap retrieved' })
  getRiskHeatmap() {
    return this.dashboardService.getRiskHeatmap();
  }

  @Get('executive-summary')
  @ApiOperation({ summary: 'Get executive summary' })
  @ApiResponse({ status: 200, description: 'Executive summary retrieved' })
  getExecutiveSummary() {
    return this.dashboardService.getExecutiveSummary();
  }
}
