import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsIn, IsDateString } from 'class-validator';

export const HAZARD_STATUSES = ['identified', 'assessed', 'controlled', 'monitoring', 'closed'] as const;
export const INCIDENT_TYPES = ['accident', 'near_miss', 'unsafe_act', 'unsafe_condition', 'illness'] as const;
export const INCIDENT_STATUSES = ['reported', 'investigating', 'action_taken', 'closed'] as const;
export const INVESTIGATION_STATUSES = ['open', 'in_progress', 'completed'] as const;

export class CreateOhsHazardDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() riskLevel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() identifiedById?: string;
  @ApiProperty() @IsDateString() identificationDate: string;
  @ApiPropertyOptional() @IsOptional() @IsString() controlMeasures?: string;
}

export class UpdateOhsHazardDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() riskLevel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() controlMeasures?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(HAZARD_STATUSES) status?: string;
}

export class CreateOhsIncidentDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty() @IsDateString() incidentDate: string;
  @ApiProperty() @IsIn(INCIDENT_TYPES) incidentType: string;
  @ApiPropertyOptional() @IsOptional() @IsString() severity?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() reportedById?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() immediateActions?: string;
}

export class UpdateOhsIncidentDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() incidentDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(INCIDENT_TYPES) incidentType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() severity?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() immediateActions?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(INCIDENT_STATUSES) status?: string;
}

export class CreateOhsInvestigationDto {
  @ApiProperty() @IsUUID() incidentId: string;
  @ApiProperty() @IsDateString() investigationDate: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() investigatorId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() rootCause?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() findings?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() recommendations?: string;
}

export class UpdateOhsInvestigationDto {
  @ApiPropertyOptional() @IsOptional() @IsDateString() investigationDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() investigatorId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() rootCause?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() findings?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() recommendations?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(INVESTIGATION_STATUSES) status?: string;
}
