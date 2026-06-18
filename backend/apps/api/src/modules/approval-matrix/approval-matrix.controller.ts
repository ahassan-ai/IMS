import {
  Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  create(@Body() dto: CreateApprovalMatrixDto) {
    return this.matrixService.create(dto);
  }

  @Get()
  findAll(@Query() filter: ApprovalMatrixFilterDto) {
    return this.matrixService.findAll(filter);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.matrixService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixDto) {
    return this.matrixService.update(id, dto);
  }

  @Post(':id/publish')
  publish(@Param('id') id: string) {
    return this.matrixService.publish(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.matrixService.remove(id);
  }

  // Resolve matrix for context
  @Post('resolve')
  resolve(@Body() dto: ResolveApprovalMatrixDto) {
    return this.matrixService.resolveMatrix(dto);
  }

  // Levels
  @Post('levels')
  createLevel(@Body() dto: CreateApprovalMatrixLevelDto) {
    return this.matrixService.createLevel(dto);
  }

  @Patch('levels/:id')
  updateLevel(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixLevelDto) {
    return this.matrixService.updateLevel(id, dto);
  }

  @Delete('levels/:id')
  removeLevel(@Param('id') id: string) {
    return this.matrixService.removeLevel(id);
  }

  // Approvers
  @Post('levels/:levelId/approvers')
  addApprover(@Param('levelId') levelId: string, @Body() dto: CreateApproverDto) {
    return this.matrixService.addApprover(levelId, dto);
  }

  @Delete('approvers/:id')
  removeApprover(@Param('id') id: string) {
    return this.matrixService.removeApprover(id);
  }

  // Rules
  @Post('rules')
  createRule(@Body() dto: CreateApprovalMatrixRuleDto) {
    return this.matrixService.createRule(dto);
  }

  @Patch('rules/:id')
  updateRule(@Param('id') id: string, @Body() dto: UpdateApprovalMatrixRuleDto) {
    return this.matrixService.updateRule(id, dto);
  }

  @Delete('rules/:id')
  removeRule(@Param('id') id: string) {
    return this.matrixService.removeRule(id);
  }
}
