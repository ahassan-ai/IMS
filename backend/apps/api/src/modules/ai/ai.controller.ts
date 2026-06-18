import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  writeFinding(@Body() dto: WriteFindingDto) {
    return this.aiService.writeFinding(dto);
  }

  @Post('suggest-clauses')
  suggestClauses(@Body() dto: SuggestClausesDto) {
    return this.aiService.suggestClauses(dto);
  }

  @Post('generate-ncr')
  generateNcr(@Body() dto: GenerateNcrDto) {
    return this.aiService.generateNcr(dto);
  }

  @Post('root-cause-analysis')
  rootCauseAnalysis(@Body() dto: RootCauseAnalysisDto) {
    return this.aiService.rootCauseAnalysis(dto);
  }

  @Post('suggest-corrective-action')
  suggestCorrectiveAction(@Body() dto: SuggestCorrectiveActionDto) {
    return this.aiService.suggestCorrectiveAction(dto);
  }

  @Post('predict-recurring')
  predictRecurring(@Body() dto: PredictRecurringDto) {
    return this.aiService.predictRecurring(dto);
  }

  @Post('generate-audit-report')
  generateAuditReport(@Body() dto: GenerateAuditReportDto) {
    return this.aiService.generateAuditReport(dto);
  }

  @Post('identify-high-risk-departments')
  identifyHighRiskDepartments(@Body() dto: IdentifyHighRiskDepartmentsDto) {
    return this.aiService.identifyHighRiskDepartments(dto);
  }

  @Post('generate-checklist')
  generateChecklist(@Body() dto: GenerateChecklistDto) {
    return this.aiService.generateChecklist(dto);
  }
}
