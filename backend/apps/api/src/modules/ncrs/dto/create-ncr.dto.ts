import { IsString, IsUUID, IsOptional, IsDateString, IsBoolean, IsEnum, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const RISK_LEVELS = ['critical', 'major', 'minor', 'observation'] as const;
export const ROOT_CAUSE_METHODS = ['5Why', 'Fishbone', 'Pareto', 'FMEA', 'Risk-Based Thinking'] as const;

export class CreateNcrDto {
  @ApiProperty()
  @IsUUID()
  findingId: string;

  @ApiProperty()
  @IsUUID()
  auditId: string;

  @ApiProperty()
  @IsUUID()
  clauseId: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidence?: string;

  @ApiProperty({ enum: RISK_LEVELS })
  @IsEnum(RISK_LEVELS)
  riskLevel: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rootCause?: string;

  @ApiPropertyOptional({ enum: ROOT_CAUSE_METHODS })
  @IsOptional()
  @IsEnum(ROOT_CAUSE_METHODS)
  rootCauseMethod?: string;

  @ApiProperty()
  @IsUUID()
  responsibleOwnerId: string;

  @ApiProperty()
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  electronicSignatureRequired?: boolean;
}
