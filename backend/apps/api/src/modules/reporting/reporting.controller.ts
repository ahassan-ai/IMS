import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportingService } from './reporting.service';
import { ReportQueryDto, ExportQueryDto } from './dto/reporting.dto';

@ApiTags('Reporting')
@ApiBearerAuth()
@Controller('reports')
export class ReportingController {
  constructor(private reportingService: ReportingService) {}

  @Get('audit')
  @ApiOperation({ summary: 'Generate audit report' })
  @ApiResponse({ status: 200, description: 'Audit report generated' })
  getAuditReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateAuditReport(query);
  }

  @Get('ncr')
  @ApiOperation({ summary: 'Generate NCR report' })
  @ApiResponse({ status: 200, description: 'NCR report generated' })
  getNcrReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateNcrReport(query);
  }

  @Get('capa')
  @ApiOperation({ summary: 'Generate CAPA report' })
  @ApiResponse({ status: 200, description: 'CAPA report generated' })
  getCapaReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateCapaReport(query);
  }

  @Get('clause-compliance')
  @ApiOperation({ summary: 'Generate clause compliance report' })
  @ApiResponse({ status: 200, description: 'Clause compliance report generated' })
  getClauseComplianceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateClauseComplianceReport(query);
  }

  @Get('department-performance')
  @ApiOperation({ summary: 'Generate department performance report' })
  @ApiResponse({ status: 200, description: 'Department performance report generated' })
  getDepartmentPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateDepartmentPerformanceReport(query);
  }

  @Get('auditor-performance')
  @ApiOperation({ summary: 'Generate auditor performance report' })
  @ApiResponse({ status: 200, description: 'Auditor performance report generated' })
  getAuditorPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateAuditorPerformanceReport(query);
  }

  @Get('executive-summary')
  @ApiOperation({ summary: 'Generate executive summary' })
  @ApiResponse({ status: 200, description: 'Executive summary generated' })
  getExecutiveSummary(@Query() query: ReportQueryDto) {
    return this.reportingService.generateExecutiveSummary(query);
  }

  @Post('export')
  @ApiOperation({ summary: 'Export report' })
  @ApiResponse({ status: 201, description: 'Report exported' })
  exportReport(@Query() query: ExportQueryDto) {
    return this.reportingService.exportReport(query);
  }
}
