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

export class AiResponseDto {
  success: boolean;
  data: any;
  model?: string;
  processingTimeMs?: number;
  cached?: boolean;
}
