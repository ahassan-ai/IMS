import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateChecklistResponseDto {
  @ApiProperty()
  @IsString()
  auditId: string;

  @ApiProperty()
  @IsString()
  questionId: string;

  @ApiProperty()
  @IsString()
  response: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  compliance?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  auditeeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
