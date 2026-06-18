import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  getKpis() {
    return this.dashboardService.getKpis();
  }

  @Get('audit-progress')
  getAuditProgress() {
    return this.dashboardService.getAuditProgress();
  }

  @Get('findings-summary')
  getFindingsSummary() {
    return this.dashboardService.getFindingsSummary();
  }

  @Get('overdue-items')
  getOverdueItems() {
    return this.dashboardService.getOverdueItems();
  }

  @Get('department-performance')
  getDepartmentPerformance() {
    return this.dashboardService.getDepartmentPerformance();
  }

  @Get('trends')
  @ApiQuery({ name: 'period', required: false, enum: ['quarterly', 'yearly'] })
  getTrends(@Query('period') period?: 'quarterly' | 'yearly') {
    return this.dashboardService.getTrends(period);
  }

  @Get('clause-heatmap')
  getClauseHeatmap() {
    return this.dashboardService.getClauseHeatmap();
  }

  @Get('calendar')
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  getCalendar(@Query('from') from?: string, @Query('to') to?: string) {
    return this.dashboardService.getCalendar(from, to);
  }

  @Get('risk-heatmap')
  getRiskHeatmap() {
    return this.dashboardService.getRiskHeatmap();
  }

  @Get('executive-summary')
  getExecutiveSummary() {
    return this.dashboardService.getExecutiveSummary();
  }
}
