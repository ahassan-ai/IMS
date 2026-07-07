import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdvancedReportingService } from './advanced-reporting.service';
import { ReportScheduleService } from './report-schedule.service';
import { ReportGenerationService } from './report-generation.service';
import { ReportDeliveryService } from './report-delivery.service';
import { CreateReportDefinitionDto, UpdateReportDefinitionDto, CreateReportScheduleDto, UpdateReportScheduleDto, GenerateReportDto } from './dto/report.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Advanced Reporting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('advanced-reports')
export class AdvancedReportingController {
  constructor(
    private service: AdvancedReportingService,
    private scheduleService: ReportScheduleService,
    private generationService: ReportGenerationService,
    private deliveryService: ReportDeliveryService,
  ) {}

  @Get('entity-types')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get available entity types for reporting' })
  @ApiResponse({ status: 200, description: 'Entity types retrieved' })
  getEntityTypes() { return this.service.getEntityTypes(); }

  @Get('entity-fields/:entityType')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get entity fields by type' })
  @ApiResponse({ status: 200, description: 'Entity fields retrieved' })
  getEntityFields(@Param('entityType') entityType: string) { return this.service.getEntityFields(entityType); }

  @Get('definitions')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get all report definitions' })
  @ApiResponse({ status: 200, description: 'Report definitions retrieved' })
  getDefinitions() { return this.service.getDefinitions(); }

  @Get('definitions/:id')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get report definition by ID' })
  @ApiResponse({ status: 200, description: 'Report definition found' })
  @ApiResponse({ status: 404, description: 'Report definition not found' })
  getDefinition(@Param('id') id: string) { return this.service.getDefinition(id); }

  @Post('definitions')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Create a report definition' })
  @ApiResponse({ status: 201, description: 'Report definition created' })
  createDefinition(@Body() dto: CreateReportDefinitionDto, @CurrentUser('id') userId: string) { return this.service.createDefinition(dto, userId); }

  @Patch('definitions/:id')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Update a report definition' })
  @ApiResponse({ status: 200, description: 'Report definition updated' })
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateReportDefinitionDto, @CurrentUser('id') userId: string) { return this.service.updateDefinition(id, dto, userId); }

  @Delete('definitions/:id')
  @Permissions('report', 'delete')
  @ApiOperation({ summary: 'Delete a report definition' })
  @ApiResponse({ status: 200, description: 'Report definition deleted' })
  deleteDefinition(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.deleteDefinition(id, userId); }

  @Get('schedules')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get all report schedules' })
  @ApiResponse({ status: 200, description: 'Report schedules retrieved' })
  getSchedules() { return this.scheduleService.getSchedules(); }

  @Post('schedules')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Create a report schedule' })
  @ApiResponse({ status: 201, description: 'Report schedule created' })
  createSchedule(@Body() dto: CreateReportScheduleDto, @CurrentUser('id') userId: string) { return this.scheduleService.createSchedule(dto, userId); }

  @Patch('schedules/:id')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Update a report schedule' })
  @ApiResponse({ status: 200, description: 'Report schedule updated' })
  updateSchedule(@Param('id') id: string, @Body() dto: UpdateReportScheduleDto) { return this.scheduleService.updateSchedule(id, dto); }

  @Delete('schedules/:id')
  @Permissions('report', 'delete')
  @ApiOperation({ summary: 'Delete a report schedule' })
  @ApiResponse({ status: 200, description: 'Report schedule deleted' })
  deleteSchedule(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.scheduleService.deleteSchedule(id, userId); }

  @Get('executions')
  @Permissions('report', 'read')
  @ApiOperation({ summary: 'Get report executions' })
  @ApiResponse({ status: 200, description: 'Report executions retrieved' })
  getExecutions(@Query('reportDefId') reportDefId?: string, @Query('limit') limit?: number) { return this.service.getExecutions(reportDefId, limit); }

  @Post('generate')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Generate a report' })
  @ApiResponse({ status: 200, description: 'Report generated' })
  generateReport(@Body() dto: GenerateReportDto, @CurrentUser('id') userId: string) { return this.generationService.generateReport(dto.reportDefId, dto.format || 'pdf', userId); }

  @Post('executions/:id/email')
  @Permissions('report', 'write')
  @ApiOperation({ summary: 'Email a report' })
  @ApiResponse({ status: 200, description: 'Report emailed' })
  emailReport(@Param('id') id: string, @Body() body: { recipients: string[] }, @CurrentUser('id') userId: string) { return this.deliveryService.emailReport(id, body.recipients, userId); }
}
