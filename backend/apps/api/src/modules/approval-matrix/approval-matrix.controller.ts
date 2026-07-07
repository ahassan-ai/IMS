import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApprovalMatrixService } from './approval-matrix.service';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  CreateApprovalMatrixDto, UpdateApprovalMatrixDto,
  CreateApprovalMatrixLevelDto, UpdateApprovalMatrixLevelDto,
  CreateApproverDto, CreateApprovalMatrixRuleDto, UpdateApprovalMatrixRuleDto,
  ApprovalMatrixFilterDto, ResolveApprovalMatrixDto,
} from './dto/approval-matrix.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Approval Matrix')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('approval-matrices')
export class ApprovalMatrixController {
  constructor(private matrixService: ApprovalMatrixService) {}

  // Matrices
  @Post()
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create an approval matrix' })
  @ApiResponse({ status: 201, description: 'Approval matrix created' })
  create(@Body() dto: CreateApprovalMatrixDto, @CurrentUser('id') userId: string) {
    return this.matrixService.create(dto, userId);
  }

  @Get()
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get all approval matrices' })
  @ApiResponse({ status: 200, description: 'Approval matrices retrieved' })
  findAll(@Query() filter: ApprovalMatrixFilterDto) {
    return this.matrixService.findAll(filter);
  }

  @Get(':id')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Get approval matrix by ID' })
  @ApiResponse({ status: 200, description: 'Approval matrix found' })
  @ApiResponse({ status: 404, description: 'Approval matrix not found' })
  findOne(@Param('id') id: string) {
    return this.matrixService.findOne(id);
  }

  @Patch(':id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix updated' })
  update(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixDto, @CurrentUser('id') userId: string) {
    return this.matrixService.update(id, dto, userId);
  }

  @Post(':id/publish')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Publish an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix published' })
  publish(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matrixService.publish(id, userId);
  }

  @Post(':id/duplicate')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Duplicate an approval matrix' })
  @ApiResponse({ status: 201, description: 'Approval matrix duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) {
    return this.matrixService.duplicate(id, dto.name, userId);
  }

  @Delete(':id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete an approval matrix' })
  @ApiResponse({ status: 200, description: 'Approval matrix deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matrixService.remove(id, userId);
  }

  // Resolve matrix for context
  @Post('resolve')
  @Permissions('workflow', 'read')
  @ApiOperation({ summary: 'Resolve approval matrix for context' })
  @ApiResponse({ status: 200, description: 'Approval matrix resolved' })
  resolve(@Body() dto: ResolveApprovalMatrixDto) {
    return this.matrixService.resolveMatrix(dto);
  }

  // Levels
  @Post('levels')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create an approval level' })
  @ApiResponse({ status: 201, description: 'Approval level created' })
  createLevel(@Body() dto: CreateApprovalMatrixLevelDto, @CurrentUser('id') userId: string) {
    return this.matrixService.createLevel(dto, userId);
  }

  @Patch('levels/:id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update an approval level' })
  @ApiResponse({ status: 200, description: 'Approval level updated' })
  updateLevel(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixLevelDto, @CurrentUser('id') userId: string) {
    return this.matrixService.updateLevel(id, dto, userId);
  }

  @Delete('levels/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete an approval level' })
  @ApiResponse({ status: 200, description: 'Approval level deleted' })
  removeLevel(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matrixService.removeLevel(id, userId);
  }

  // Approvers
  @Post('levels/:levelId/approvers')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Add an approver to a level' })
  @ApiResponse({ status: 201, description: 'Approver added' })
  addApprover(@Param('levelId') levelId: string, @Body() dto: CreateApproverDto, @CurrentUser('id') userId: string) {
    return this.matrixService.addApprover(levelId, dto, userId);
  }

  @Delete('approvers/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Remove an approver' })
  @ApiResponse({ status: 200, description: 'Approver removed' })
  removeApprover(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matrixService.removeApprover(id, userId);
  }

  // Rules
  @Post('rules')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Create an approval rule' })
  @ApiResponse({ status: 201, description: 'Approval rule created' })
  createRule(@Body() dto: CreateApprovalMatrixRuleDto, @CurrentUser('id') userId: string) {
    return this.matrixService.createRule(dto, userId);
  }

  @Patch('rules/:id')
  @Permissions('workflow', 'write')
  @ApiOperation({ summary: 'Update an approval rule' })
  @ApiResponse({ status: 200, description: 'Approval rule updated' })
  updateRule(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixRuleDto, @CurrentUser('id') userId: string) {
    return this.matrixService.updateRule(id, dto, userId);
  }

  @Delete('rules/:id')
  @Permissions('workflow', 'delete')
  @ApiOperation({ summary: 'Delete an approval rule' })
  @ApiResponse({ status: 200, description: 'Approval rule deleted' })
  removeRule(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matrixService.removeRule(id, userId);
  }
}
