import { IsString, IsOptional, IsUUID, IsInt, IsBoolean, IsArray, IsObject, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWorkflowDefinitionDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsString()
  entityType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class UpdateWorkflowDefinitionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class CreateWorkflowStageDto {
  @ApiProperty()
  @IsUUID()
  workflowDefinitionId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  positionX?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  positionY?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  assignableRoles?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  assignableUsers?: string[];
}

export class UpdateWorkflowStageDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  positionX?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  positionY?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  assignableRoles?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  assignableUsers?: string[];
}

export class CreateWorkflowTransitionDto {
  @ApiProperty()
  @IsUUID()
  workflowDefinitionId: string;

  @ApiProperty()
  @IsUUID()
  fromStageId: string;

  @ApiProperty()
  @IsUUID()
  toStageId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conditionExpression?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  conditionConfig?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAutomatic?: boolean;
}

export class UpdateWorkflowTransitionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  fromStageId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  toStageId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conditionExpression?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  conditionConfig?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAutomatic?: boolean;
}

export class WorkflowFilterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;
}

export class ExecuteTransitionDto {
  @ApiProperty()
  @IsUUID()
  transitionId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class StartWorkflowInstanceDto {
  @ApiProperty()
  @IsUUID()
  workflowDefinitionId: string;

  @ApiProperty()
  @IsString()
  entityType: string;

  @ApiProperty()
  @IsUUID()
  entityId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

export class SaveWorkflowDto {
  @ApiProperty()
  @IsObject()
  definition: Record<string, any>;

  @ApiProperty()
  @IsArray()
  stages: any[];

  @ApiProperty()
  @IsArray()
  transitions: any[];
}
