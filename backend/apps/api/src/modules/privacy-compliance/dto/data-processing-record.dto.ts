import { IsString, IsOptional, IsBoolean, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDataProcessingRecordDto {
  @ApiProperty()
  @IsString()
  recordNumber: string;

  @ApiProperty()
  @IsString()
  processName: string;

  @ApiProperty()
  @IsString()
  purpose: string;

  @ApiProperty()
  @IsString()
  dataCategories: string;

  @ApiProperty()
  @IsString()
  dataSubjects: string;

  @ApiProperty()
  @IsString()
  legalBasis: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  retentionPeriod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hasAutomatedDecisionMaking?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  automatedDecisionDetails?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipients?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thirdCountryTransfers?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  safeguardsForTransfers?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  dataProtectionOfficerId?: string;
}

export class UpdateDataProcessingRecordDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  processName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  purpose?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataCategories?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjects?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  legalBasis?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  retentionPeriod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hasAutomatedDecisionMaking?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  automatedDecisionDetails?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipients?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thirdCountryTransfers?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  safeguardsForTransfers?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  dataProtectionOfficerId?: string;
}

export class DataProcessingRecordFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  legalBasis?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
