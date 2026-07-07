import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsIn, IsDateString } from 'class-validator';

export const SUGGESTION_STATUSES = ['submitted', 'under_review', 'approved', 'rejected', 'implemented'] as const;

export class CreateSuggestionDto {
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() description: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() submittedById?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() impact?: string;
}

export class UpdateSuggestionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() impact?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(SUGGESTION_STATUSES) status?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() reviewedById?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() reviewDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() reviewNotes?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() implementedDate?: string;
}
