import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdvancedReportingService } from './advanced-reporting.service';
import { CreateReportDefinitionDto, UpdateReportDefinitionDto, CreateReportScheduleDto, UpdateReportScheduleDto, GenerateReportDto } from './dto/report.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Advanced Reporting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('advanced-reports')
export class AdvancedReportingController {
  constructor(private service: AdvancedReportingService) {}

  @Get('entity-types')
  @ApiOperation({ summary: 'Get available entity types for reporting' })
  @ApiResponse({ status: 200, description: 'Entity types retrieved' })
  getEntityTypes() { return this.service.getEntityTypes(); }

  @Get('entity-fields/:entityType')
  @ApiOperation({ summary: 'Get entity fields by type' })
  @ApiResponse({ status: 200, description: 'Entity fields retrieved' })
  getEntityFields(@Param('entityType') entityType: string) { return this.service.getEntityFields(entityType); }

  @Get('definitions')
  @ApiOperation({ summary: 'Get all report definitions' })
  @ApiResponse({ status: 200, description: 'Report definitions retrieved' })
  getDefinitions() { return this.service.getDefinitions(); }

  @Get('definitions/:id')
  @ApiOperation({ summary: 'Get report definition by ID' })
  @ApiResponse({ status: 200, description: 'Report definition found' })
  @ApiResponse({ status: 404, description: 'Report definition not found' })
  getDefinition(@Param('id') id: string) { return this.service.getDefinition(id); }

  @Post('definitions')
  @ApiOperation({ summary: 'Create a report definition' })
  @ApiResponse({ status: 201, description: 'Report definition created' })
  createDefinition(@Body() dto: CreateReportDefinitionDto, @CurrentUser('id') userId: string) { return this.service.createDefinition(dto, userId); }

  @Patch('definitions/:id')
  @ApiOperation({ summary: 'Update a report definition' })
  @ApiResponse({ status: 200, description: 'Report definition updated' })
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateReportDefinitionDto) { return this.service.updateDefinition(id, dto); }

  @Delete('definitions/:id')
  @ApiOperation({ summary: 'Delete a report definition' })
  @ApiResponse({ status: 200, description: 'Report definition deleted' })
  deleteDefinition(@Param('id') id: string) { return this.service.deleteDefinition(id); }

  @Get('schedules')
  @ApiOperation({ summary: 'Get all report schedules' })
  @ApiResponse({ status: 200, description: 'Report schedules retrieved' })
  getSchedules() { return this.service.getSchedules(); }

  @Post('schedules')
  @ApiOperation({ summary: 'Create a report schedule' })
  @ApiResponse({ status: 201, description: 'Report schedule created' })
  createSchedule(@Body() dto: CreateReportScheduleDto, @CurrentUser('id') userId: string) { return this.service.createSchedule(dto, userId); }

  @Patch('schedules/:id')
  @ApiOperation({ summary: 'Update a report schedule' })
  @ApiResponse({ status: 200, description: 'Report schedule updated' })
  updateSchedule(@Param('id') id: string, @Body() dto: UpdateReportScheduleDto) { return this.service.updateSchedule(id, dto); }

  @Delete('schedules/:id')
  @ApiOperation({ summary: 'Delete a report schedule' })
  @ApiResponse({ status: 200, description: 'Report schedule deleted' })
  deleteSchedule(@Param('id') id: string) { return this.service.deleteSchedule(id); }

  @Get('executions')
  @ApiOperation({ summary: 'Get report executions' })
  @ApiResponse({ status: 200, description: 'Report executions retrieved' })
  getExecutions(@Query('reportDefId') reportDefId?: string, @Query('limit') limit?: number) { return this.service.getExecutions(reportDefId, limit); }

  @Post('generate')
  @ApiOperation({ summary: 'Generate a report' })
  @ApiResponse({ status: 200, description: 'Report generated' })
  generateReport(@Body() dto: GenerateReportDto, @CurrentUser('id') userId: string) { return this.service.generateReport(dto.reportDefId, dto.format || 'pdf', userId); }

  @Post('executions/:id/email')
  @ApiOperation({ summary: 'Email a report' })
  @ApiResponse({ status: 200, description: 'Report emailed' })
  emailReport(@Param('id') id: string, @Body() body: { recipients: string[] }) { return this.service.emailReport(id, body.recipients); }
}
