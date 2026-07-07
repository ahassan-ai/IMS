import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import {
  WriteFindingDto,
  SuggestClausesDto,
  GenerateNcrDto,
  RootCauseAnalysisDto,
  SuggestCorrectiveActionDto,
  PredictRecurringDto,
  GenerateAuditReportDto,
  IdentifyHighRiskDepartmentsDto,
  GenerateChecklistDto,
  ScheduleAuditsDto,
  DetectAnomaliesDto,
  TranslateReportDto,
  ChatDto,
} from './dto/ai.dto';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Permissions('ai', 'write')
  @Post('write-finding')
  @ApiOperation({ summary: 'Generate a finding using AI' })
  @ApiResponse({ status: 200, description: 'Finding generated' })
  writeFinding(@Body() dto: WriteFindingDto) {
    return this.aiService.writeFinding(dto);
  }

  @Permissions('ai', 'write')
  @Post('suggest-clauses')
  @ApiOperation({ summary: 'Suggest relevant ISO clauses' })
  @ApiResponse({ status: 200, description: 'Clauses suggested' })
  suggestClauses(@Body() dto: SuggestClausesDto) {
    return this.aiService.suggestClauses(dto);
  }

  @Permissions('ai', 'write')
  @Post('generate-ncr')
  @ApiOperation({ summary: 'Generate an NCR using AI' })
  @ApiResponse({ status: 200, description: 'NCR generated' })
  generateNcr(@Body() dto: GenerateNcrDto) {
    return this.aiService.generateNcr(dto);
  }

  @Permissions('ai', 'write')
  @Post('root-cause-analysis')
  @ApiOperation({ summary: 'Perform root cause analysis using AI' })
  @ApiResponse({ status: 200, description: 'Root cause analysis generated' })
  rootCauseAnalysis(@Body() dto: RootCauseAnalysisDto) {
    return this.aiService.rootCauseAnalysis(dto);
  }

  @Permissions('ai', 'write')
  @Post('suggest-corrective-action')
  @ApiOperation({ summary: 'Suggest corrective actions using AI' })
  @ApiResponse({ status: 200, description: 'Corrective actions suggested' })
  suggestCorrectiveAction(@Body() dto: SuggestCorrectiveActionDto) {
    return this.aiService.suggestCorrectiveAction(dto);
  }

  @Permissions('ai', 'write')
  @Post('predict-recurring')
  @ApiOperation({ summary: 'Predict recurring issues using AI' })
  @ApiResponse({ status: 200, description: 'Prediction generated' })
  predictRecurring(@Body() dto: PredictRecurringDto) {
    return this.aiService.predictRecurring(dto);
  }

  @Permissions('ai', 'write')
  @Post('generate-audit-report')
  @ApiOperation({ summary: 'Generate an audit report using AI' })
  @ApiResponse({ status: 200, description: 'Audit report generated' })
  generateAuditReport(@Body() dto: GenerateAuditReportDto) {
    return this.aiService.generateAuditReport(dto);
  }

  @Permissions('ai', 'write')
  @Post('identify-high-risk-departments')
  @ApiOperation({ summary: 'Identify high-risk departments using AI' })
  @ApiResponse({ status: 200, description: 'High-risk departments identified' })
  identifyHighRiskDepartments(@Body() dto: IdentifyHighRiskDepartmentsDto) {
    return this.aiService.identifyHighRiskDepartments(dto);
  }

  @Permissions('ai', 'write')
  @Post('generate-checklist')
  @ApiOperation({ summary: 'Generate a checklist using AI' })
  @ApiResponse({ status: 200, description: 'Checklist generated' })
  generateChecklist(@Body() dto: GenerateChecklistDto) {
    return this.aiService.generateChecklist(dto);
  }

  @Permissions('ai', 'write')
  @Post('chat')
  @ApiOperation({ summary: 'General AI chat for audit assistance' })
  @ApiResponse({ status: 200, description: 'Chat response generated' })
  chat(@Body() dto: ChatDto) {
    return this.aiService.chat(dto);
  }

  @Permissions('ai', 'write')
  @Post('schedule-audits')
  @ApiOperation({ summary: 'Generate risk-based audit schedule using AI' })
  @ApiResponse({ status: 200, description: 'Audit schedule generated' })
  scheduleAudits(@Body() dto: ScheduleAuditsDto) {
    return this.aiService.scheduleAudits(dto);
  }

  @Permissions('ai', 'write')
  @Post('detect-anomalies')
  @ApiOperation({ summary: 'Detect anomalies in NCR data using AI' })
  @ApiResponse({ status: 200, description: 'Anomalies detected' })
  detectAnomalies(@Body() dto: DetectAnomaliesDto) {
    return this.aiService.detectAnomalies(dto);
  }

  @Permissions('ai', 'write')
  @Post('translate')
  @ApiOperation({ summary: 'Translate text between Arabic and English' })
  @ApiResponse({ status: 200, description: 'Text translated' })
  translateReport(@Body() dto: TranslateReportDto) {
    return this.aiService.translateReport(dto);
  }
}
