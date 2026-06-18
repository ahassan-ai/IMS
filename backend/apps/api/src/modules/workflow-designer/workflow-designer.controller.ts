import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WorkflowDesignerService } from './workflow-designer.service';
import {
  CreateWorkflowDefinitionDto, UpdateWorkflowDefinitionDto,
  CreateWorkflowStageDto, UpdateWorkflowStageDto,
  CreateWorkflowTransitionDto, UpdateWorkflowTransitionDto,
  StartWorkflowInstanceDto, ExecuteTransitionDto,
  SaveWorkflowDto, WorkflowFilterDto,
} from './dto/workflow-designer.dto';

@ApiTags('Workflow Designer')
@ApiBearerAuth()
@Controller('workflows')
export class WorkflowDesignerController {
  constructor(private workflowService: WorkflowDesignerService) {}

  // Definitions
  @Post('definitions')
  @ApiOperation({ summary: 'Create a workflow definition' })
  @ApiResponse({ status: 201, description: 'Workflow definition created' })
  createDefinition(@Body() dto: CreateWorkflowDefinitionDto) {
    return this.workflowService.createDefinition(dto);
  }

  @Get('definitions')
  @ApiOperation({ summary: 'Get all workflow definitions' })
  @ApiResponse({ status: 200, description: 'Workflow definitions retrieved' })
  findAllDefinitions(@Query() filter: WorkflowFilterDto) {
    return this.workflowService.findAllDefinitions(filter);
  }

  @Get('definitions/:id')
  @ApiOperation({ summary: 'Get workflow definition by ID' })
  @ApiResponse({ status: 200, description: 'Workflow definition found' })
  @ApiResponse({ status: 404, description: 'Workflow definition not found' })
  findDefinitionById(@Param('id') id: string) {
    return this.workflowService.findDefinitionById(id);
  }

  @Patch('definitions/:id')
  @ApiOperation({ summary: 'Update a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition updated' })
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateWorkflowDefinitionDto) {
    return this.workflowService.updateDefinition(id, dto);
  }

  @Post('definitions/:id/publish')
  @ApiOperation({ summary: 'Publish a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition published' })
  publishDefinition(@Param('id') id: string) {
    return this.workflowService.publishDefinition(id);
  }

  @Delete('definitions/:id')
  @ApiOperation({ summary: 'Delete a workflow definition' })
  @ApiResponse({ status: 200, description: 'Workflow definition deleted' })
  removeDefinition(@Param('id') id: string) {
    return this.workflowService.removeDefinition(id);
  }

  // Save full workflow canvas
  @Post('save')
  @ApiOperation({ summary: 'Save full workflow canvas' })
  @ApiResponse({ status: 201, description: 'Workflow saved' })
  saveWorkflow(@Body() dto: SaveWorkflowDto) {
    return this.workflowService.saveWorkflow(dto);
  }

  // Stages
  @Post('stages')
  @ApiOperation({ summary: 'Create a workflow stage' })
  @ApiResponse({ status: 201, description: 'Workflow stage created' })
  createStage(@Body() dto: CreateWorkflowStageDto) {
    return this.workflowService.createStage(dto);
  }

  @Patch('stages/:id')
  @ApiOperation({ summary: 'Update a workflow stage' })
  @ApiResponse({ status: 200, description: 'Workflow stage updated' })
  updateStage(@Param('id') id: string, @Body() dto: UpdateWorkflowStageDto) {
    return this.workflowService.updateStage(id, dto);
  }

  @Delete('stages/:id')
  @ApiOperation({ summary: 'Delete a workflow stage' })
  @ApiResponse({ status: 200, description: 'Workflow stage deleted' })
  removeStage(@Param('id') id: string) {
    return this.workflowService.removeStage(id);
  }

  // Transitions
  @Post('transitions')
  @ApiOperation({ summary: 'Create a workflow transition' })
  @ApiResponse({ status: 201, description: 'Workflow transition created' })
  createTransition(@Body() dto: CreateWorkflowTransitionDto) {
    return this.workflowService.createTransition(dto);
  }

  @Patch('transitions/:id')
  @ApiOperation({ summary: 'Update a workflow transition' })
  @ApiResponse({ status: 200, description: 'Workflow transition updated' })
  updateTransition(@Param('id') id: string, @Body() dto: UpdateWorkflowTransitionDto) {
    return this.workflowService.updateTransition(id, dto);
  }

  @Delete('transitions/:id')
  @ApiOperation({ summary: 'Delete a workflow transition' })
  @ApiResponse({ status: 200, description: 'Workflow transition deleted' })
  removeTransition(@Param('id') id: string) {
    return this.workflowService.removeTransition(id);
  }

  // Instances
  @Post('instances')
  @ApiOperation({ summary: 'Start a workflow instance' })
  @ApiResponse({ status: 201, description: 'Workflow instance started' })
  startInstance(@Body() dto: StartWorkflowInstanceDto) {
    return this.workflowService.startInstance(dto);
  }

  @Get('instances')
  @ApiOperation({ summary: 'Get all workflow instances' })
  @ApiResponse({ status: 200, description: 'Workflow instances retrieved' })
  findAllInstances(@Query() filter: WorkflowFilterDto) {
    return this.workflowService.findAllInstances(filter);
  }

  @Get('instances/entity/:entityType/:entityId')
  @ApiOperation({ summary: 'Find workflow instances by entity' })
  @ApiResponse({ status: 200, description: 'Workflow instances retrieved' })
  findInstancesByEntity(@Param('entityType') entityType: string, @Param('entityId') entityId: string) {
    return this.workflowService.findInstancesByEntity(entityType, entityId);
  }

  @Get('instances/:id')
  @ApiOperation({ summary: 'Get workflow instance by ID' })
  @ApiResponse({ status: 200, description: 'Workflow instance found' })
  @ApiResponse({ status: 404, description: 'Workflow instance not found' })
  findInstanceById(@Param('id') id: string) {
    return this.workflowService.findInstanceById(id);
  }

  @Post('instances/:id/transition')
  @ApiOperation({ summary: 'Execute a workflow transition' })
  @ApiResponse({ status: 200, description: 'Transition executed' })
  executeTransition(@Param('id') id: string, @Body() dto: ExecuteTransitionDto) {
    return this.workflowService.executeTransition(id, dto);
  }

  @Post('instances/:id/terminate')
  @ApiOperation({ summary: 'Terminate a workflow instance' })
  @ApiResponse({ status: 200, description: 'Workflow instance terminated' })
  terminateInstance(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.workflowService.terminateInstance(id, reason);
  }

  @Get('instances/:id/history')
  @ApiOperation({ summary: 'Get workflow instance history' })
  @ApiResponse({ status: 200, description: 'Workflow instance history retrieved' })
  getInstanceHistory(@Param('id') id: string) {
    return this.workflowService.getInstanceHistory(id);
  }
}
