import { IsString, IsOptional, IsDateString, IsUUID, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCertificateDto {
  @ApiProperty({ example: 'QMS-2024-001' })
  @IsString()
  certificateNumber: string;

  @ApiProperty({ example: 'SGS' })
  @IsString()
  issuingBody: string;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  issueDate: string;

  @ApiPropertyOptional({ example: '2027-01-14' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value === '' ? null : value)
  expiryDate?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scope?: string;

  @ApiPropertyOptional({ enum: ['active', 'expired', 'suspended', 'withdrawn'], default: 'active' })
  @IsOptional()
  @IsString()
  @IsIn(['active', 'expired', 'suspended', 'withdrawn'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value === '' ? null : value)
  attachmentUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  @Transform(({ value }) => value === '' ? null : value)
  standardId?: string | null;
}
