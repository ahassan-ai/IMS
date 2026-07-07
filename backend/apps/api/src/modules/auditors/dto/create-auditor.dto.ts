import { IsString, IsOptional, IsNumber, IsBoolean, IsUUID, IsEmail, IsIn, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAuditorDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty()
  @IsString()
  fullName: string;

  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional({ default: 'internal' })
  @IsOptional()
  @IsString()
  @IsIn(['lead', 'internal', 'external'])
  type?: string;

  @ApiPropertyOptional({ default: 'active' })
  @IsOptional()
  @IsString()
  @IsIn(['active', 'inactive', 'on_leave'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  qualificationLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yearsExperience?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAuditorDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['lead', 'internal', 'external'])
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['active', 'inactive', 'on_leave'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  qualificationLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yearsExperience?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class AddCertificationDto {
  @ApiProperty()
  @IsString()
  certificationName: string;

  @ApiProperty()
  @IsString()
  issuingBody: string;

  @ApiProperty()
  @IsDateString()
  issueDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

export class AddTrainingDto {
  @ApiProperty()
  @IsString()
  trainingName: string;

  @ApiProperty()
  @IsString()
  provider: string;

  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  certificateUrl?: string;
}

export class AddCompetenceDto {
  @ApiProperty()
  @IsString()
  competenceArea: string;

  @ApiProperty()
  @IsString()
  @IsIn(['basic', 'intermediate', 'advanced', 'expert'])
  proficiencyLevel: string;

  @ApiProperty()
  @IsDateString()
  lastAssessedDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assessorId?: string;
}

export class UpdateCertificationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  certificationName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  issuingBody?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  issueDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

export class UpdateTrainingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trainingName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  certificateUrl?: string;
}

export class UpdateCompetenceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  competenceArea?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['basic', 'intermediate', 'advanced', 'expert'])
  proficiencyLevel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lastAssessedDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assessorId?: string;
}

export class UpdateStatusDto {
  @ApiProperty({ enum: ['active', 'inactive', 'on_leave'] })
  @IsString()
  @IsIn(['active', 'inactive', 'on_leave'])
  status: string;
}

export class AvailableAuditorQueryDto {
  @ApiProperty()
  @IsUUID()
  departmentId: string;

  @ApiProperty()
  startDate: string;

  @ApiProperty()
  endDate: string;
}
