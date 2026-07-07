import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsIn, IsNumber, IsDateString, Min, Max } from 'class-validator';

export const PLAN_STATUSES = ['draft', 'active', 'completed', 'cancelled'] as const;
export const COURSE_STATUSES = ['planned', 'in_progress', 'completed', 'cancelled'] as const;
export const ENROLLMENT_STATUSES = ['enrolled', 'in_progress', 'completed', 'dropped'] as const;

export class CreateTrainingPlanDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiProperty() @IsNumber() @Min(2000) @Max(2100) year: number;
}

export class UpdateTrainingPlanDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() departmentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(2000) @Max(2100) year?: number;
  @ApiPropertyOptional() @IsOptional() @IsIn(PLAN_STATUSES) status?: string;
}

export class CreateTrainingCourseDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() planId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() provider?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() duration?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() durationUnit?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() cost?: number;
}

export class UpdateTrainingCourseDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() planId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() provider?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() startDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() endDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() duration?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() durationUnit?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() cost?: number;
  @ApiPropertyOptional() @IsOptional() @IsIn(COURSE_STATUSES) status?: string;
}

export class CreateTrainingEnrollmentDto {
  @ApiProperty() @IsUUID() courseId: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() userId?: string;
  @ApiProperty() @IsDateString() enrollmentDate: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() hours?: number;
}

export class UpdateTrainingEnrollmentDto {
  @ApiPropertyOptional() @IsOptional() @IsIn(ENROLLMENT_STATUSES) status?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() completionDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) @Max(100) score?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() certificateUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() hours?: number;
}

export class CreateTrainingEvaluationDto {
  @ApiProperty() @IsUUID() enrollmentId: string;
  @ApiProperty() @IsDateString() evaluationDate: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(1) @Max(5) effectivenessLevel?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() feedback?: string;
}
