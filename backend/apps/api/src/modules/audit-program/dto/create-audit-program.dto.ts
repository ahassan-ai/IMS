import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested, Min, Max, IsDateString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuditCriteriaDto {
  @ApiPropertyOptional({ enum: ['iso_standard', 'procedure', 'instruction', 'legal', 'document', 'clause'] })
  @IsOptional()
  @IsString()
  criteriaType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  criteriaId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  criteriaName?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;
}

export class ProgramDepartmentDto {
  @ApiProperty()
  @IsString()
  departmentId: string;

  @ApiPropertyOptional({ default: 'clause' })
  @IsOptional()
  @IsString()
  criteriaType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  riskRanking?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 10, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  riskScore?: number;

  @ApiPropertyOptional({ enum: ['high', 'medium', 'low'], default: 'medium' })
  @IsOptional()
  @IsString()
  processImportance?: string;

  @ApiPropertyOptional({ enum: ['conforming', 'minor', 'major', 'none'], default: 'none' })
  @IsOptional()
  @IsString()
  previousAuditResult?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  lastFindingCount?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  lastNcrCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  changesDescription?: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @Max(12)
  auditFrequency: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lastAuditDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuditCriteriaDto)
  criteria?: AuditCriteriaDto[];
}

export class CreateAuditProgramDto {
  @ApiProperty()
  @IsNumber()
  @Min(2020)
  @Max(2099)
  year: number;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  objectives?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scope?: string;

  @ApiPropertyOptional({ default: 'draft' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  riskBased?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProgramDepartmentDto)
  departments?: ProgramDepartmentDto[];
}
