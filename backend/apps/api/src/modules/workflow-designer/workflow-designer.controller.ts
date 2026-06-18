import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  createDefinition(@Body() dto: CreateWorkflowDefinitionDto) {
    return this.workflowService.createDefinition(dto);
  }

  @Get('definitions')
  findAllDefinitions(@Query() filter: WorkflowFilterDto) {
    return this.workflowService.findAllDefinitions(filter);
  }

  @Get('definitions/:id')
  findDefinitionById(@Param('id') id: string) {
    return this.workflowService.findDefinitionById(id);
  }

  @Patch('definitions/:id')
  updateDefinition(@Param('id') id: string, @Body() dto: UpdateWorkflowDefinitionDto) {
    return this.workflowService.updateDefinition(id, dto);
  }

  @Post('definitions/:id/publish')
  publishDefinition(@Param('id') id: string) {
    return this.workflowService.publishDefinition(id);
  }

  @Delete('definitions/:id')
  removeDefinition(@Param('id') id: string) {
    return this.workflowService.removeDefinition(id);
  }

  // Save full workflow canvas
  @Post('save')
  saveWorkflow(@Body() dto: SaveWorkflowDto) {
    return this.workflowService.saveWorkflow(dto);
  }

  // Stages
  @Post('stages')
  createStage(@Body() dto: CreateWorkflowStageDto) {
    return this.workflowService.createStage(dto);
  }

  @Patch('stages/:id')
  updateStage(@Param('id') id: string, @Body() dto: UpdateWorkflowStageDto) {
    return this.workflowService.updateStage(id, dto);
  }

  @Delete('stages/:id')
  removeStage(@Param('id') id: string) {
    return this.workflowService.removeStage(id);
  }

  // Transitions
  @Post('transitions')
  createTransition(@Body() dto: CreateWorkflowTransitionDto) {
    return this.workflowService.createTransition(dto);
  }

  @Patch('transitions/:id')
  updateTransition(@Param('id') id: string, @Body() dto: UpdateWorkflowTransitionDto) {
    return this.workflowService.updateTransition(id, dto);
  }

  @Delete('transitions/:id')
  removeTransition(@Param('id') id: string) {
    return this.workflowService.removeTransition(id);
  }

  // Instances
  @Post('instances')
  startInstance(@Body() dto: StartWorkflowInstanceDto) {
    return this.workflowService.startInstance(dto);
  }

  @Get('instances')
  findAllInstances(@Query() filter: WorkflowFilterDto) {
    return this.workflowService.findAllInstances(filter);
  }

  @Get('instances/entity/:entityType/:entityId')
  findInstancesByEntity(@Param('entityType') entityType: string, @Param('entityId') entityId: string) {
    return this.workflowService.findInstancesByEntity(entityType, entityId);
  }

  @Get('instances/:id')
  findInstanceById(@Param('id') id: string) {
    return this.workflowService.findInstanceById(id);
  }

  @Post('instances/:id/transition')
  executeTransition(@Param('id') id: string, @Body() dto: ExecuteTransitionDto) {
    return this.workflowService.executeTransition(id, dto);
  }

  @Post('instances/:id/terminate')
  terminateInstance(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.workflowService.terminateInstance(id, reason);
  }

  @Get('instances/:id/history')
  getInstanceHistory(@Param('id') id: string) {
    return this.workflowService.getInstanceHistory(id);
  }
}
