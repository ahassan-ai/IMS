import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class ProgramDepartmentDto {
  @ApiProperty()
  @IsString()
  departmentId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  riskRanking?: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @Max(12)
  auditFrequency: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lastAuditDate?: string;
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
