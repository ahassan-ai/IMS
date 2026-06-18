import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApprovalMatrixService } from './approval-matrix.service';
import {
  CreateApprovalMatrixDto, UpdateApprovalMatrixDto,
  CreateApprovalMatrixLevelDto, UpdateApprovalMatrixLevelDto,
  CreateApproverDto, CreateApprovalMatrixRuleDto, UpdateApprovalMatrixRuleDto,
  ApprovalMatrixFilterDto, ResolveApprovalMatrixDto,
} from './dto/approval-matrix.dto';

@ApiTags('Approval Matrix')
@ApiBearerAuth()
@Controller('approval-matrices')
export class ApprovalMatrixController {
  constructor(private matrixService: ApprovalMatrixService) {}

  // Matrices
  @Post()
  @ApiOperation({ summary: 'Create an approval matrix' })
  @ApiResponse({ status: 201, description: 'Approval matrix created' })
  create(@Body() dto: CreateApprovalMatrixDto) {
    return this.matrixService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all approval matrices' })
  @ApiResponse({ status: 200, description: 'Approval matrices retrieved' })
  findAll(@Query() filter: ApprovalMatrixFilterDto) {
    return this.matrixService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get approval matrix by ID' })
  @ApiResponse({ status: 200, description: 'Approval matrix found' })
  @ApiResponse({ status: 404, description: 'Approval matrix not found' })
  findOne(@Param('id') id: string) {
    return this.matrixService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix updated' })
  update(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixDto) {
    return this.matrixService.update(id, dto);
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix published' })
  publish(@Param('id') id: string) {
    return this.matrixService.publish(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix deleted' })
  remove(@Param('id') id: string) {
    return this.matrixService.remove(id);
  }

  // Resolve matrix for context
  @Post('resolve')
  @ApiOperation({ summary: 'Resolve approval matrix for context' })
  @ApiResponse({ status: 200, description: 'Approval matrix resolved' })
  resolve(@Body() dto: ResolveApprovalMatrixDto) {
    return this.matrixService.resolveMatrix(dto);
  }

  // Levels
  @Post('levels')
  @ApiOperation({ summary: 'Create an approval level' })
  @ApiResponse({ status: 201, description: 'Approval level created' })
  createLevel(@Body() dto: CreateApprovalMatrixLevelDto) {
    return this.matrixService.createLevel(dto);
  }

  @Patch('levels/:id')
  @ApiOperation({ summary: 'Update an approval level' })
  @ApiResponse({ status: 200, description: 'Approval level updated' })
  updateLevel(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixLevelDto) {
    return this.matrixService.updateLevel(id, dto);
  }

  @Delete('levels/:id')
  @ApiOperation({ summary: 'Delete an approval level' })
  @ApiResponse({ status: 200, description: 'Approval level deleted' })
  removeLevel(@Param('id') id: string) {
    return this.matrixService.removeLevel(id);
  }

  // Approvers
  @Post('levels/:levelId/approvers')
  @ApiOperation({ summary: 'Add an approver to a level' })
  @ApiResponse({ status: 201, description: 'Approver added' })
  addApprover(@Param('levelId') levelId: string, @Body() dto: CreateApproverDto) {
    return this.matrixService.addApprover(levelId, dto);
  }

  @Delete('approvers/:id')
  @ApiOperation({ summary: 'Remove an approver' })
  @ApiResponse({ status: 200, description: 'Approver removed' })
  removeApprover(@Param('id') id: string) {
    return this.matrixService.removeApprover(id);
  }

  // Rules
  @Post('rules')
  @ApiOperation({ summary: 'Create an approval rule' })
  @ApiResponse({ status: 201, description: 'Approval rule created' })
  createRule(@Body() dto: CreateApprovalMatrixRuleDto) {
    return this.matrixService.createRule(dto);
  }

  @Patch('rules/:id')
  @ApiOperation({ summary: 'Update an approval rule' })
  @ApiResponse({ status: 200, description: 'Approval rule updated' })
  updateRule(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixRuleDto) {
    return this.matrixService.updateRule(id, dto);
  }

  @Delete('rules/:id')
  @ApiOperation({ summary: 'Delete an approval rule' })
  @ApiResponse({ status: 200, description: 'Approval rule deleted' })
  removeRule(@Param('id') id: string) {
    return this.matrixService.removeRule(id);
  }
}
