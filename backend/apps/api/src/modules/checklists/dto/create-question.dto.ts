import { IsString, IsOptional, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateQuestionDto {
  @ApiProperty()
  @IsString()
  questionText: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  guidanceText?: string;

  @ApiPropertyOptional({ default: 'conformity' })
  @IsOptional()
  @IsString()
  responseType?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  evidenceRequired?: boolean;

  @ApiPropertyOptional({ default: 'yes_no' })
  @IsOptional()
  @IsString()
  questionType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clauseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}
