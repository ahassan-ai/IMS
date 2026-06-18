import { IsString, IsOptional, IsNumber, IsBoolean, IsUUID, IsEmail, IsIn } from 'class-validator';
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
  issueDate: string;

  @ApiPropertyOptional()
  @IsOptional()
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
  date: string;

  @ApiPropertyOptional()
  @IsOptional()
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
  proficiencyLevel: string;

  @ApiProperty()
  lastAssessedDate: string;

  @ApiProperty()
  @IsUUID()
  assessorId: string;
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
