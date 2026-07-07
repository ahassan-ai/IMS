import { Controller, Get, Post, Body, Query, Param, Res, UseGuards, UploadedFile, UseInterceptors, ParseUUIDPipe, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ReportGeneratorService } from './report-generator.service';
import { ReportExportService } from './report-export.service';
import { DataImportService } from './data-import.service';
import { ReportQueryDto, ExportQueryDto } from './dto/reporting.dto';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const ALLOWED_DOWNLOAD_FORMATS = ['csv', 'pdf', 'xlsx', 'excel'] as const;

@ApiTags('Reporting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('reports')
export class ReportingController {
  constructor(
    private reportGeneratorService: ReportGeneratorService,
    private reportExportService: ReportExportService,
    private dataImportService: DataImportService,
  ) {}

  @Get('audit')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate audit report' })
  @ApiResponse({ status: 200, description: 'Audit report generated' })
  getAuditReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateAuditReport(query);
  }

  @Get('ncr')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate NCR report' })
  @ApiResponse({ status: 200, description: 'NCR report generated' })
  getNcrReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateNcrReport(query);
  }

  @Get('capa')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate CAPA report' })
  @ApiResponse({ status: 200, description: 'CAPA report generated' })
  getCapaReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateCapaReport(query);
  }

  @Get('clause-compliance')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate clause compliance report' })
  @ApiResponse({ status: 200, description: 'Clause compliance report generated' })
  getClauseComplianceReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateClauseComplianceReport(query);
  }

  @Get('department-performance')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate department performance report' })
  @ApiResponse({ status: 200, description: 'Department performance report generated' })
  getDepartmentPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateDepartmentPerformanceReport(query);
  }

  @Get('auditor-performance')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate auditor performance report' })
  @ApiResponse({ status: 200, description: 'Auditor performance report generated' })
  getAuditorPerformanceReport(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateAuditorPerformanceReport(query);
  }

  @Get('executive-summary')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Generate executive summary' })
  @ApiResponse({ status: 200, description: 'Executive summary generated' })
  getExecutiveSummary(@Query() query: ReportQueryDto) {
    return this.reportGeneratorService.generateExecutiveSummary(query);
  }

  @Post('export')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Export report as file (CSV, PDF, Excel, etc.)' })
  @ApiResponse({ status: 200, description: 'Report file streamed' })
  async exportReport(@Body() query: ExportQueryDto, @Res() res: Response) {
    const result = await this.reportExportService.exportReport(query);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.content);
  }

  @Get('download/:id/:format')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Download a generated report file' })
  @ApiResponse({ status: 200, description: 'Report file streamed' })
  @ApiResponse({ status: 404, description: 'Report file not found' })
  async downloadReport(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Param('format') format: string,
    @Res() res: Response,
  ) {
    if (!ALLOWED_DOWNLOAD_FORMATS.includes(format as typeof ALLOWED_DOWNLOAD_FORMATS[number])) {
      throw new BadRequestException(`Invalid format: ${format}. Allowed: ${ALLOWED_DOWNLOAD_FORMATS.join(', ')}`);
    }
    const result = await this.reportExportService.getDownloadableFile(id, format);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.content);
  }

  @Get('data/:entityType')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Export entity data as CSV, Excel, or PDF' })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel', 'pdf'], description: 'Export format (default: csv)' })
  @ApiResponse({ status: 200, description: 'Entity data file streamed' })
  async exportEntityData(
    @Param('entityType') entityType: string,
    @Query('format') format: string = 'csv',
    @Query() filters: Record<string, unknown>,
    @Res() res: Response,
  ) {
    const { format: _unused, ...filterParams } = filters;
    const result = await this.reportExportService.exportEntityData(entityType, format, filterParams);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.content);
  }

  @Get('import/:entityType/template')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Download import template CSV for entity type' })
  @ApiResponse({ status: 200, description: 'Template CSV file' })
  async getImportTemplate(@Param('entityType') entityType: string, @Res() res: Response) {
    const result = await this.reportExportService.getImportTemplate(entityType);
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.content);
  }

  @Post('import/:entityType')
  @Permissions('report', 'write')
  @SkipEnvelope()
  @ApiOperation({ summary: 'Import entity data from CSV or Excel file' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'file', type: 'string', format: 'binary', description: 'CSV or Excel file' })
  @ApiResponse({ status: 201, description: 'Data imported successfully' })
  @UseInterceptors(FileInterceptor('file'))
  async importEntityData(
    @Param('entityType') entityType: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: string,
  ) {
    if (!file) {
      return { success: false, message: 'No file uploaded' };
    }
    return this.dataImportService.importEntityData(entityType, file, userId);
  }
}
