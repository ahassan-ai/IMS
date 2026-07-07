import { IsString, IsOptional, IsBoolean, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConsentRecordDto {
  @ApiProperty()
  @IsString()
  dataSubjectId: string;

  @ApiProperty()
  @IsEmail()
  dataSubjectEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjectName?: string;

  @ApiProperty()
  @IsString()
  consentType: string;

  @ApiProperty()
  @IsString()
  consentText: string;

  @ApiProperty()
  @IsBoolean()
  isGranted: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  proofDocument?: string;
}

export class ConsentRecordFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjectEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  consentType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isGranted?: boolean;
}
