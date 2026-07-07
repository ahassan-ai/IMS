import { IsString, IsOptional, IsArray, IsUUID, IsObject, IsIn, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReportDefinitionDto {
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty() @IsString() entityType: string;
  @ApiProperty() @IsArray() fields: { key: string; label: string; sortable?: boolean; width?: number }[];
  @ApiPropertyOptional() @IsOptional() @IsArray() filters?: { field: string; operator: string; value: string }[];
  @ApiPropertyOptional() @IsOptional() @IsString() groupBy?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() sortBy?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['ASC', 'DESC']) sortOrder?: 'ASC' | 'DESC';
  @ApiPropertyOptional() @IsOptional() @IsObject() chartConfig?: Record<string, unknown>;
}

export class UpdateReportDefinitionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() entityType?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() fields?: { key: string; label: string; sortable?: boolean; width?: number }[];
  @ApiPropertyOptional() @IsOptional() @IsArray() filters?: { field: string; operator: string; value: string }[];
  @ApiPropertyOptional() @IsOptional() @IsString() groupBy?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() sortBy?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['ASC', 'DESC']) sortOrder?: 'ASC' | 'DESC';
  @ApiPropertyOptional() @IsOptional() @IsObject() chartConfig?: Record<string, unknown>;
}

export class CreateReportScheduleDto {
  @ApiProperty() @IsUUID() reportDefId: string;
  @ApiProperty() @IsString() cron: string;
  @ApiProperty() @IsArray() recipients: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() format?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() enabled?: boolean;
}

export class UpdateReportScheduleDto {
  @ApiPropertyOptional() @IsOptional() @IsString() cron?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() recipients?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() format?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() enabled?: boolean;
}

export class GenerateReportDto {
  @ApiProperty() @IsUUID() reportDefId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() format?: string;
}
