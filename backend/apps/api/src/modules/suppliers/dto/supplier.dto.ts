import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsIn, IsNumber, IsBoolean, IsDateString, Min, Max } from 'class-validator';

export const SUPPLIER_STATUSES = ['pending', 'approved', 'suspended', 'blacklisted'] as const;

export class CreateSupplierDto {
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() nameAr?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() contactPerson?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
}

export class UpdateSupplierDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() nameAr?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() contactPerson?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(SUPPLIER_STATUSES) status?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateSupplierEvaluationDto {
  @ApiProperty() @IsUUID() supplierId: string;
  @ApiProperty() @IsDateString() evaluationDate: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() evaluatorId?: string;
  @ApiPropertyOptional() @IsOptional() criteriaScores?: object;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) totalScore: number;
  @ApiPropertyOptional() @IsOptional() @IsString() comments?: string;
}
