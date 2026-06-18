import { IsString, IsOptional, IsUUID, IsInt, IsArray, IsObject, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApprovalMatrixDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  entityType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class UpdateApprovalMatrixDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['draft', 'active', 'archived'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class CreateApprovalMatrixLevelDto {
  @ApiProperty()
  @IsUUID()
  approvalMatrixId: string;

  @ApiProperty()
  @IsInt()
  level: number;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['sequential', 'parallel', 'any'])
  approvalType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  approvers?: CreateApproverDto[];
}

export class UpdateApprovalMatrixLevelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  level?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['sequential', 'parallel', 'any'])
  approvalType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class CreateApproverDto {
  @ApiProperty()
  @IsString()
  @IsIn(['role', 'user'])
  approverType: string;

  @ApiProperty()
  @IsString()
  approverId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  order?: number;
}

export class CreateApprovalMatrixRuleDto {
  @ApiProperty()
  @IsUUID()
  approvalMatrixId: string;

  @ApiProperty()
  @IsString()
  field: string;

  @ApiProperty()
  @IsString()
  @IsIn(['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'in'])
  operator: string;

  @ApiProperty()
  @IsString()
  value: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  priority?: number;
}

export class UpdateApprovalMatrixRuleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  field?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'in'])
  operator?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  priority?: number;
}

export class ApprovalMatrixFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;
}

export class ResolveApprovalMatrixDto {
  @ApiProperty()
  @IsString()
  entityType: string;

  @ApiProperty()
  @IsObject()
  context: Record<string, any>;
}
