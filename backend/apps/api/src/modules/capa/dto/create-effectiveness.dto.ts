import { IsString, IsUUID, IsDateString, IsBoolean, IsEnum, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const EFFECTIVENESS_RATINGS = ['highly_effective', 'effective', 'partially_effective', 'ineffective'] as const;

export class CreateEffectivenessDto {
  @ApiProperty()
  @IsUUID()
  evaluatorId: string;

  @ApiProperty()
  @IsDateString()
  evaluationDate: string;

  @ApiProperty({ enum: EFFECTIVENESS_RATINGS })
  @IsEnum(EFFECTIVENESS_RATINGS)
  rating: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comments?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  followUpRequired?: boolean;
}
