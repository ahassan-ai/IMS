import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ReportingService } from './reporting.service';
import { ReportQueryDto, ExportQueryDto } from './dto/reporting.dto';

@ApiTags('Reporting')
@ApiBearerAuth()
@Controller('reports')
export class ReportingController {
  constructor(private reportingService: ReportingService) {}

  @Get('audit')
  getAuditReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateAuditReport(query);
  }

  @Get('ncr')
  getNcrReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateNcrReport(query);
  }

  @Get('capa')
  getCapaReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateCapaReport(query);
  }

  @Get('clause-compliance')
  getClauseComplianceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateClauseComplianceReport(query);
  }

  @Get('department-performance')
  getDepartmentPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateDepartmentPerformanceReport(query);
  }

  @Get('auditor-performance')
  getAuditorPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportingService.generateAuditorPerformanceReport(query);
  }

  @Get('executive-summary')
  getExecutiveSummary(@Query() query: ReportQueryDto) {
    return this.reportingService.generateExecutiveSummary(query);
  }

  @Post('export')
  exportReport(@Query() query: ExportQueryDto) {
    return this.reportingService.exportReport(query);
  }
}
