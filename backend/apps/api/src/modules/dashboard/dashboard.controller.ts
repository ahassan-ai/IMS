import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardRiskService } from './dashboard-risk.service';
import { DashboardGovernanceService } from './dashboard-governance.service';
import { DashboardCalendarService } from './dashboard-calendar.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly riskService: DashboardRiskService,
    private readonly governanceService: DashboardGovernanceService,
    private readonly calendarService: DashboardCalendarService,
  ) {}

  @Get('kpis')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get dashboard KPIs' })
  @ApiResponse({ status: 200, description: 'KPIs retrieved' })
  getKpis() {
    return this.dashboardService.getKpis();
  }

  @Get('audit-progress')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get audit progress data' })
  @ApiResponse({ status: 200, description: 'Audit progress retrieved' })
  getAuditProgress() {
    return this.dashboardService.getAuditProgress();
  }

  @Get('findings-summary')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get findings summary' })
  @ApiResponse({ status: 200, description: 'Findings summary retrieved' })
  getFindingsSummary() {
    return this.dashboardService.getFindingsSummary();
  }

  @Get('overdue-items')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get overdue items' })
  @ApiResponse({ status: 200, description: 'Overdue items retrieved' })
  getOverdueItems() {
    return this.calendarService.getOverdueItems();
  }

  @Get('department-performance')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get department performance data' })
  @ApiResponse({ status: 200, description: 'Department performance retrieved' })
  getDepartmentPerformance() {
    return this.dashboardService.getDepartmentPerformance();
  }

  @Get('trends')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get trend data' })
  @ApiResponse({ status: 200, description: 'Trend data retrieved' })
  @ApiQuery({ name: 'period', required: false, enum: ['quarterly', 'yearly'] })
  getTrends(@Query('period') period?: 'quarterly' | 'yearly') {
    return this.dashboardService.getTrends(period);
  }

  @Get('clause-heatmap')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get clause heatmap data' })
  @ApiResponse({ status: 200, description: 'Clause heatmap retrieved' })
  getClauseHeatmap() {
    return this.riskService.getClauseHeatmap();
  }

  @Get('calendar')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get calendar data' })
  @ApiResponse({ status: 200, description: 'Calendar data retrieved' })
  @ApiQuery({ name: 'start', required: false })
  @ApiQuery({ name: 'end', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  getCalendar(
    @Query('start') start?: string,
    @Query('end') end?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.calendarService.getCalendar(start || from, end || to);
  }

  @Get('risk-heatmap')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get risk heatmap data' })
  @ApiResponse({ status: 200, description: 'Risk heatmap retrieved' })
  getRiskHeatmap() {
    return this.riskService.getRiskHeatmap();
  }

  @Get('executive-summary')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get executive summary' })
  @ApiResponse({ status: 200, description: 'Executive summary retrieved' })
  getExecutiveSummary() {
    return this.governanceService.getExecutiveSummary();
  }

  @Get('governance-kpis')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get governance KPIs for the integrated management system' })
  @ApiResponse({ status: 200, description: 'Governance KPIs retrieved' })
  getGovernanceKpis() {
    return this.governanceService.getGovernanceKpis();
  }

  @Get('ims-performance')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get IMS performance indicators across all dimensions' })
  @ApiResponse({ status: 200, description: 'IMS performance indicators retrieved' })
  getImsPerformance() {
    return this.governanceService.getImsPerformanceIndicators();
  }
}
