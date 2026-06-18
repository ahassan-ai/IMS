import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AiService } from './ai.service';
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
} from './dto/ai.dto';

@ApiTags('AI')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('write-finding')
  @ApiOperation({ summary: 'Generate a finding using AI' })
  @ApiResponse({ status: 200, description: 'Finding generated' })
  writeFinding(@Body() dto: WriteFindingDto) {
    return this.aiService.writeFinding(dto);
  }

  @Post('suggest-clauses')
  @ApiOperation({ summary: 'Suggest relevant ISO clauses' })
  @ApiResponse({ status: 200, description: 'Clauses suggested' })
  suggestClauses(@Body() dto: SuggestClausesDto) {
    return this.aiService.suggestClauses(dto);
  }

  @Post('generate-ncr')
  @ApiOperation({ summary: 'Generate an NCR using AI' })
  @ApiResponse({ status: 200, description: 'NCR generated' })
  generateNcr(@Body() dto: GenerateNcrDto) {
    return this.aiService.generateNcr(dto);
  }

  @Post('root-cause-analysis')
  @ApiOperation({ summary: 'Perform root cause analysis using AI' })
  @ApiResponse({ status: 200, description: 'Root cause analysis generated' })
  rootCauseAnalysis(@Body() dto: RootCauseAnalysisDto) {
    return this.aiService.rootCauseAnalysis(dto);
  }

  @Post('suggest-corrective-action')
  @ApiOperation({ summary: 'Suggest corrective actions using AI' })
  @ApiResponse({ status: 200, description: 'Corrective actions suggested' })
  suggestCorrectiveAction(@Body() dto: SuggestCorrectiveActionDto) {
    return this.aiService.suggestCorrectiveAction(dto);
  }

  @Post('predict-recurring')
  @ApiOperation({ summary: 'Predict recurring issues using AI' })
  @ApiResponse({ status: 200, description: 'Prediction generated' })
  predictRecurring(@Body() dto: PredictRecurringDto) {
    return this.aiService.predictRecurring(dto);
  }

  @Post('generate-audit-report')
  @ApiOperation({ summary: 'Generate an audit report using AI' })
  @ApiResponse({ status: 200, description: 'Audit report generated' })
  generateAuditReport(@Body() dto: GenerateAuditReportDto) {
    return this.aiService.generateAuditReport(dto);
  }

  @Post('identify-high-risk-departments')
  @ApiOperation({ summary: 'Identify high-risk departments using AI' })
  @ApiResponse({ status: 200, description: 'High-risk departments identified' })
  identifyHighRiskDepartments(@Body() dto: IdentifyHighRiskDepartmentsDto) {
    return this.aiService.identifyHighRiskDepartments(dto);
  }

  @Post('generate-checklist')
  @ApiOperation({ summary: 'Generate a checklist using AI' })
  @ApiResponse({ status: 200, description: 'Checklist generated' })
  generateChecklist(@Body() dto: GenerateChecklistDto) {
    return this.aiService.generateChecklist(dto);
  }
}
