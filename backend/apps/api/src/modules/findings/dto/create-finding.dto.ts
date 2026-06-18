import { IsString, IsUUID, IsOptional, IsDateString, IsBoolean, IsArray, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFindingDto {
  @ApiProperty()
  @IsUUID()
  auditId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  checklistResponseId?: string;

  @ApiProperty()
  @IsUUID()
  clauseId: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  evidence?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  documentId?: string;

  @ApiProperty({ enum: ['minor', 'major', 'observation', 'opportunity_for_improvement'] })
  @IsString()
  severity: string;

  @ApiProperty()
  @IsUUID()
  departmentId: string;

  @ApiProperty()
  @IsUUID()
  responsibleUserId: string;

  @ApiProperty()
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  electronicSignatureRequired?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  attachmentIds?: string[];
}
