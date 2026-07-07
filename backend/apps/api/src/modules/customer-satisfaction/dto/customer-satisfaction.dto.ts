import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsIn, IsDateString, IsNumber, Min, Max } from 'class-validator';

export const SURVEY_STATUSES = ['draft', 'active', 'closed', 'archived'] as const;

export class CreateSurveyDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() surveyType?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiProperty() @IsDateString() startDate: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() endDate?: string;
}

export class UpdateSurveyDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() surveyType?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(SURVEY_STATUSES) status?: string;
}

export class CreateSurveyResponseDto {
  @ApiProperty() @IsUUID() surveyId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() respondentName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() respondentEmail?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() department?: string;
  @ApiProperty() @IsDateString() responseDate: string;
  @ApiProperty() scores: object;
  @ApiPropertyOptional() @IsOptional() @IsString() comments?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) @Max(100) overallScore?: number;
}

export class CreateGapAnalysisDto {
  @ApiProperty() @IsUUID() surveyId: string;
  @ApiProperty() @IsDateString() analysisDate: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() analyzedById?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) @Max(100) overallScore?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) @Max(100) targetScore?: number;
  @ApiPropertyOptional() @IsOptional() gaps?: object;
  @ApiPropertyOptional() @IsOptional() @IsString() actionItems?: string;
}
