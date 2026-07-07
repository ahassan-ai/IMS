import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WorkflowDesignerService } from './workflow-designer.service';
import { WorkflowInstanceService } from './workflow-instance.service';
import {
  CreateWorkflowDefinitionDto, UpdateWorkflowDefinitionDto,
  CreateWorkflowStageDto, UpdateWorkflowStageDto,
  CreateWorkflowTransitionDto, UpdateWorkflowTransitionDto,
  StartWorkflowInstanceDto, ExecuteTransitionDto,
  SaveWorkflowDto, WorkflowFilterDto,
} from './dto/workflow-designer.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Workflow Designer')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('workflows')
export class WorkflowDesignerController {
  constructor(
    private workflowService: WorkflowDesignerService,
    private instanceService: WorkflowInstanceService,
  ) {}

  // Definitions
  @Post('definitions')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create a workflow definition' })
  @ApiResponse({ status: 201, description: 'Workflow definition created' })
  createDefinition(@Body() dto: CreateWorkflowDefinitionDto, @CurrentUser('id') userId: string) {
    return this.workflowService.createDefinition(dto, userId);
  }

  @Get('definitions')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get all workflow definitions' })
  @ApiResponse({ status: 200, description: 'Workflow definitions retrieved' })
  findAllDefinitions(@Query() filter: WorkflowFilterDto) {
    return this.workflowService.findAllDefinitions(filter);
  }

  @Get('definitions/:id')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get workflow definition by ID' })
  @ApiResponse({ status: 200, description: 'Workflow definition found' })
  @ApiResponse({ status: 404, description: 'Workflow definition not found' })
  findDefinitionById(@Param('id') id: string) {
    return this.workflowService.findDefinitionById(id);
  }

  @Patch('definitions/:id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition updated' })
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateWorkflowDefinitionDto, @CurrentUser('id') userId: string) {
    return this.workflowService.updateDefinition(id, dto, userId);
  }

  @Post('definitions/:id/publish')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Publish a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition published' })
  publishDefinition(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.workflowService.publishDefinition(id, userId);
  }

  @Delete('definitions/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition deleted' })
  removeDefinition(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.workflowService.removeDefinition(id, userId);
  }

  // Save full workflow canvas
  @Post('save')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Save full workflow canvas' })
  @ApiResponse({ status: 201, description: 'Workflow saved' })
  saveWorkflow(@Body() dto: SaveWorkflowDto, @CurrentUser('id') userId: string) {
    return this.workflowService.saveWorkflow(dto, userId);
  }

  // Stages
  @Post('stages')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create a workflow stage' })
  @ApiResponse({ status: 201, description: 'Workflow stage created' })
  createStage(@Body() dto: CreateWorkflowStageDto, @CurrentUser('id') userId: string) {
    return this.workflowService.createStage(dto, userId);
  }

  @Patch('stages/:id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update a workflow stage' })
  @ApiResponse({ status: 200, description: 'Workflow stage updated' })
  updateStage(@Param('id') id: string, @Body() dto: UpdateWorkflowStageDto, @CurrentUser('id') userId: string) {
    return this.workflowService.updateStage(id, dto, userId);
  }

  @Delete('stages/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete a workflow stage' })
  @ApiResponse({ status: 200, description: 'Workflow stage deleted' })
  removeStage(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.workflowService.removeStage(id, userId);
  }

  // Transitions
  @Post('transitions')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create a workflow transition' })
  @ApiResponse({ status: 201, description: 'Workflow transition created' })
  createTransition(@Body() dto: CreateWorkflowTransitionDto, @CurrentUser('id') userId: string) {
    return this.workflowService.createTransition(dto, userId);
  }

  @Patch('transitions/:id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update a workflow transition' })
  @ApiResponse({ status: 200, description: 'Workflow transition updated' })
  updateTransition(@Param('id') id: string, @Body() dto: UpdateWorkflowTransitionDto, @CurrentUser('id') userId: string) {
    return this.workflowService.updateTransition(id, dto, userId);
  }

  @Delete('transitions/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete a workflow transition' })
  @ApiResponse({ status: 200, description: 'Workflow transition deleted' })
  removeTransition(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.workflowService.removeTransition(id, userId);
  }

  // Instances
  @Post('instances')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Start a workflow instance' })
  @ApiResponse({ status: 201, description: 'Workflow instance started' })
  startInstance(@Body() dto: StartWorkflowInstanceDto, @CurrentUser('id') userId: string) {
    return this.instanceService.startInstance(dto, userId);
  }

  @Get('instances')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get all workflow instances' })
  @ApiResponse({ status: 200, description: 'Workflow instances retrieved' })
  findAllInstances(@Query() filter: WorkflowFilterDto) {
    return this.instanceService.findAllInstances(filter);
  }

  @Get('instances/entity/:entityType/:entityId')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Find workflow instances by entity' })
  @ApiResponse({ status: 200, description: 'Workflow instances retrieved' })
  findInstancesByEntity(@Param('entityType') entityType: string, @Param('entityId') entityId: string) {
    return this.instanceService.findInstancesByEntity(entityType, entityId);
  }

  @Get('instances/:id')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get workflow instance by ID' })
  @ApiResponse({ status: 200, description: 'Workflow instance found' })
  @ApiResponse({ status: 404, description: 'Workflow instance not found' })
  findInstanceById(@Param('id') id: string) {
    return this.instanceService.findInstanceById(id);
  }

  @Post('instances/:id/transition')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Execute a workflow transition' })
  @ApiResponse({ status: 200, description: 'Transition executed' })
  executeTransition(@Param('id') id: string, @Body() dto: ExecuteTransitionDto, @CurrentUser('id') userId: string) {
    return this.instanceService.executeTransition(id, dto, userId);
  }

  @Post('instances/:id/terminate')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Terminate a workflow instance' })
  @ApiResponse({ status: 200, description: 'Workflow instance terminated' })
  terminateInstance(@Param('id') id: string, @Body('reason') reason: string, @CurrentUser('id') userId: string) {
    return this.instanceService.terminateInstance(id, reason, userId);
  }

  @Get('instances/:id/history')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get workflow instance history' })
  @ApiResponse({ status: 200, description: 'Workflow instance history retrieved' })
  getInstanceHistory(@Param('id') id: string) {
    return this.instanceService.getInstanceHistory(id);
  }
}
