import { IsString, IsOptional, IsEmail, IsIn, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DSR_TYPES, DSR_STATUSES } from '../entities/data-subject-request.entity';

export class CreateDataSubjectRequestDto {
  @ApiProperty()
  @IsString()
  requestNumber: string;

  @ApiProperty()
  @IsEmail()
  dataSubjectEmail: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjectName?: string;

  @ApiProperty({ enum: DSR_TYPES })
  @IsIn(DSR_TYPES)
  requestType: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assignedToId?: string;
}

export class UpdateDataSubjectRequestDto {
  @ApiPropertyOptional({ enum: DSR_STATUSES })
  @IsOptional()
  @IsIn(DSR_STATUSES)
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  response?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assignedToId?: string;
}

export class DataSubjectRequestFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requestType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataSubjectEmail?: string;
}
