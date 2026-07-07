import { IsString, IsOptional, IsIn, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PIA_STATUSES, PIA_RISK_LEVELS } from '../entities/privacy-impact-assessment.entity';

export class CreatePrivacyImpactAssessmentDto {
  @ApiProperty()
  @IsString()
  assessmentNumber: string;

  @ApiProperty()
  @IsString()
  projectName: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  dataProcessed: string;

  @ApiProperty()
  @IsString()
  risksIdentified: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mitigationMeasures?: string;

  @ApiPropertyOptional({ enum: PIA_RISK_LEVELS })
  @IsOptional()
  @IsIn(PIA_RISK_LEVELS)
  riskLevel?: string;
}

export class UpdatePrivacyImpactAssessmentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataProcessed?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  risksIdentified?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mitigationMeasures?: string;

  @ApiPropertyOptional({ enum: PIA_RISK_LEVELS })
  @IsOptional()
  @IsIn(PIA_RISK_LEVELS)
  riskLevel?: string;

  @ApiPropertyOptional({ enum: PIA_STATUSES })
  @IsOptional()
  @IsIn(PIA_STATUSES)
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  reviewedById?: string;
}

export class PrivacyImpactAssessmentFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  riskLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  projectName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  createdById?: string;
}
