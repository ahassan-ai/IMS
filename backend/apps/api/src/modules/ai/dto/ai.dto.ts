import { IsString, IsOptional, IsUUID, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WriteFindingDto {
  @ApiProperty()
  @IsString()
  auditDescription: string;

  @ApiProperty()
  @IsString()
  clauseNumber: string;

  @ApiProperty()
  @IsString()
  standardName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidence?: string;
}

export class SuggestClausesDto {
  @ApiProperty()
  @IsString()
  context: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  standardName?: string;
}

export class GenerateNcrDto {
  @ApiProperty()
  @IsString()
  findingDescription: string;

  @ApiProperty()
  @IsString()
  clauseReference: string;

  @ApiProperty()
  @IsString()
  severity: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidence?: string;
}

export class RootCauseAnalysisDto {
  @ApiProperty()
  @IsString()
  problemDescription: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  symptoms?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  processArea?: string;
}

export class SuggestCorrectiveActionDto {
  @ApiProperty()
  @IsString()
  rootCause: string;

  @ApiProperty()
  @IsString()
  problemDescription: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  riskLevel?: string;
}

export class PredictRecurringDto {
  @ApiProperty()
  @IsString()
  findingHistory: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  processArea?: string;
}

export class GenerateAuditReportDto {
  @ApiProperty()
  @IsString()
  auditTitle: string;

  @ApiProperty()
  @IsString()
  auditScope: string;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  findings: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additionalNotes?: string;
}

export class IdentifyHighRiskDepartmentsDto {
  @ApiProperty()
  @IsString()
  auditData: string;

  @ApiProperty()
  @IsString()
  ncrData: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  riskData?: string;
}

export class GenerateChecklistDto {
  @ApiProperty()
  @IsString()
  auditType: string;

  @ApiProperty()
  @IsString()
  standardName: string;

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  clauses: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  department?: string;
}

export class ScheduleAuditsDto {
  @ApiPropertyOptional({ description: 'JSON string of departments with risk scores' })
  @IsOptional()
  @IsString()
  departmentRisks?: string;

  @ApiPropertyOptional({ description: 'JSON string of recent NCR data' })
  @IsOptional()
  @IsString()
  ncrData?: string;

  @ApiPropertyOptional({ description: 'JSON string of recent findings data' })
  @IsOptional()
  @IsString()
  findingData?: string;

  @ApiPropertyOptional({ description: 'JSON string of unresolved risks' })
  @IsOptional()
  @IsString()
  riskData?: string;

  @ApiPropertyOptional({ description: 'Audit frequency in months (default 12)' })
  @IsOptional()
  frequencyMonths?: number;

  @ApiPropertyOptional({ description: 'Date range start (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Date range end (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Preferred language for response (ar/en)' })
  @IsOptional()
  @IsString()
  language?: string;
}

export class DetectAnomaliesDto {
  @ApiProperty({ description: 'JSON string of NCR/finding history data' })
  @IsString()
  ncrHistory: string;

  @ApiPropertyOptional({ description: 'Department filter' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: 'Date range start (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Date range end (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Preferred language for response (ar/en)' })
  @IsOptional()
  @IsString()
  language?: string;
}

export class TranslateReportDto {
  @ApiProperty({ description: 'Text to translate' })
  @IsString()
  text: string;

  @ApiProperty({ description: 'Source language (ar/en)' })
  @IsString()
  sourceLanguage: string;

  @ApiProperty({ description: 'Target language (ar/en)' })
  @IsString()
  targetLanguage: string;
}

export class ChatDto {
  @ApiProperty({ description: 'User message prompt' })
  @IsString()
  prompt: string;

  @ApiPropertyOptional({ description: 'Action context' })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ description: 'Additional context as JSON string' })
  @IsOptional()
  context?: Record<string, unknown>;
}

export class AiResponseDto {
  success: boolean;
  data: unknown;
  model?: string;
  processingTimeMs?: number;
  cached?: boolean;
}
