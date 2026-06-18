import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  getEntityTypes() { return this.service.getEntityTypes(); }

  @Get('entity-fields/:entityType')
  getEntityFields(@Param('entityType') entityType: string) { return this.service.getEntityFields(entityType); }

  @Get('definitions')
  getDefinitions() { return this.service.getDefinitions(); }

  @Get('definitions/:id')
  getDefinition(@Param('id') id: string) { return this.service.getDefinition(id); }

  @Post('definitions')
  createDefinition(@Body() dto: CreateReportDefinitionDto, @CurrentUser('id') userId: string) { return this.service.createDefinition(dto, userId); }

  @Patch('definitions/:id')
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateReportDefinitionDto) { return this.service.updateDefinition(id, dto); }

  @Delete('definitions/:id')
  deleteDefinition(@Param('id') id: string) { return this.service.deleteDefinition(id); }

  @Get('schedules')
  getSchedules() { return this.service.getSchedules(); }

  @Post('schedules')
  createSchedule(@Body() dto: CreateReportScheduleDto, @CurrentUser('id') userId: string) { return this.service.createSchedule(dto, userId); }

  @Patch('schedules/:id')
  updateSchedule(@Param('id') id: string, @Body() dto: UpdateReportScheduleDto) { return this.service.updateSchedule(id, dto); }

  @Delete('schedules/:id')
  deleteSchedule(@Param('id') id: string) { return this.service.deleteSchedule(id); }

  @Get('executions')
  getExecutions(@Query('reportDefId') reportDefId?: string, @Query('limit') limit?: number) { return this.service.getExecutions(reportDefId, limit); }

  @Post('generate')
  generateReport(@Body() dto: GenerateReportDto, @CurrentUser('id') userId: string) { return this.service.generateReport(dto.reportDefId, dto.format || 'pdf', userId); }

  @Post('executions/:id/email')
  emailReport(@Param('id') id: string, @Body() body: { recipients: string[] }) { return this.service.emailReport(id, body.recipients); }
}
