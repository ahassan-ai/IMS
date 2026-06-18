import { IsString, IsUUID, IsOptional, IsDateString, IsBoolean, IsEnum, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const CAPA_TYPES = ['corrective', 'preventive', 'improvement'] as const;
export const ROOT_CAUSE_METHODS = ['5Why', 'Fishbone', 'Pareto', 'FMEA'] as const;

export class CreateCapaDto {
  @ApiProperty()
  @IsUUID()
  ncrId: string;

  @ApiProperty({ enum: CAPA_TYPES })
  @IsEnum(CAPA_TYPES)
  type: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ROOT_CAUSE_METHODS })
  @IsOptional()
  @IsEnum(ROOT_CAUSE_METHODS)
  rootCauseMethod?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rootCauseDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actionPlan?: string;

  @ApiProperty()
  @IsUUID()
  responsiblePersonId: string;

  @ApiProperty()
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  electronicSignatureRequired?: boolean;
}
