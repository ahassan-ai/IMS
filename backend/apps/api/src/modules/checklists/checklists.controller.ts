import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChecklistsService } from './checklists.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateChecklistTemplateDto } from './dto/create-checklist-template.dto';
import { UpdateChecklistTemplateDto } from './dto/update-checklist-template.dto';
import { CloneChecklistTemplateDto } from './dto/clone-checklist-template.dto';
import { CreateChecklistResponseDto } from './dto/create-checklist-response.dto';
import { AddEvidenceDto } from './dto/add-evidence.dto';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { UpdateResponseDto } from './dto/update-response.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Checklists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('checklists')
export class ChecklistsController {
  constructor(private readonly checklistsService: ChecklistsService) {}

  @Post('templates')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Create a checklist template' })
  @ApiResponse({ status: 201, description: 'Checklist template created' })
  createTemplate(@Body() dto: CreateChecklistTemplateDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.createTemplate(dto, userId);
  }

  @Get('templates')
  @Permissions('checklist', 'read')
  @ApiOperation({ summary: 'Get all checklist templates' })
  @ApiResponse({ status: 200, description: 'Checklist templates retrieved' })
  findAllTemplates(@Query() paginationDto: PaginationDto) {
    return this.checklistsService.findAllTemplates(paginationDto);
  }

  @Get('templates/:id')
  @Permissions('checklist', 'read')
  @ApiOperation({ summary: 'Get checklist template by ID' })
  @ApiResponse({ status: 200, description: 'Checklist template found' })
  @ApiResponse({ status: 404, description: 'Checklist template not found' })
  findOneTemplate(@Param('id') id: string) {
    return this.checklistsService.findOneTemplate(id);
  }

  @Patch('templates/:id')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Update a checklist template' })
  @ApiResponse({ status: 200, description: 'Checklist template updated' })
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateChecklistTemplateDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.updateTemplate(id, dto, userId);
  }

  @Delete('templates/:id')
  @Permissions('checklist', 'delete')
  @ApiOperation({ summary: 'Delete a checklist template' })
  @ApiResponse({ status: 200, description: 'Checklist template deleted' })
  removeTemplate(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.checklistsService.removeTemplate(id, userId);
  }

  @Post('templates/:id/clone')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Clone a checklist template' })
  @ApiResponse({ status: 201, description: 'Checklist template cloned' })
  cloneTemplate(@Param('id') id: string, @Body() dto: CloneChecklistTemplateDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.cloneTemplate(id, dto.name, userId);
  }

  @Post('templates/:templateId/sections')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Add a section to a template' })
  @ApiResponse({ status: 201, description: 'Section added' })
  addSection(@Param('templateId') templateId: string, @Body() dto: CreateSectionDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.addSection(templateId, dto, userId);
  }

  @Patch('sections/:id')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Update a checklist section' })
  @ApiResponse({ status: 200, description: 'Section updated' })
  updateSection(@Param('id') id: string, @Body() dto: UpdateSectionDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.updateSection(id, dto, userId);
  }

  @Delete('sections/:id')
  @Permissions('checklist', 'delete')
  @ApiOperation({ summary: 'Delete a checklist section' })
  @ApiResponse({ status: 200, description: 'Section deleted' })
  removeSection(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.checklistsService.removeSection(id, userId);
  }

  @Post('sections/:sectionId/questions')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Add a question to a section' })
  @ApiResponse({ status: 201, description: 'Question added' })
  addQuestion(@Param('sectionId') sectionId: string, @Body() dto: CreateQuestionDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.addQuestion(sectionId, dto, userId);
  }

  @Patch('questions/:id')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Update a checklist question' })
  @ApiResponse({ status: 200, description: 'Question updated' })
  updateQuestion(@Param('id') id: string, @Body() dto: UpdateQuestionDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.updateQuestion(id, dto, userId);
  }

  @Delete('questions/:id')
  @Permissions('checklist', 'delete')
  @ApiOperation({ summary: 'Delete a checklist question' })
  @ApiResponse({ status: 200, description: 'Question deleted' })
  removeQuestion(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.checklistsService.removeQuestion(id, userId);
  }

  @Post('responses')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Create a checklist response' })
  @ApiResponse({ status: 201, description: 'Checklist response created' })
  createResponse(@Body() dto: CreateChecklistResponseDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.createResponse(dto, userId);
  }

  @Post('responses/bulk')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Submit bulk checklist responses' })
  @ApiResponse({ status: 201, description: 'Bulk responses submitted' })
  submitBulkResponses(@Body() dtos: CreateChecklistResponseDto[], @CurrentUser('id') userId: string) {
    return this.checklistsService.submitBulkResponses(dtos, userId);
  }

  @Patch('responses/:id')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Update a checklist response' })
  @ApiResponse({ status: 200, description: 'Checklist response updated' })
  updateResponse(@Param('id') id: string, @Body() dto: UpdateResponseDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.updateResponse(id, dto, userId);
  }

  @Get('audits/:auditId/responses')
  @Permissions('checklist', 'read')
  @ApiOperation({ summary: 'Get responses for an audit' })
  @ApiResponse({ status: 200, description: 'Audit responses retrieved' })
  getResponsesByAudit(@Param('auditId') auditId: string) {
    return this.checklistsService.getResponsesByAudit(auditId);
  }

  @Post('responses/:responseId/evidence')
  @Permissions('checklist', 'write')
  @ApiOperation({ summary: 'Add evidence to a response' })
  @ApiResponse({ status: 201, description: 'Evidence added' })
  addEvidence(@Param('responseId') responseId: string, @Body() dto: AddEvidenceDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.addEvidence(responseId, dto, userId);
  }

  @Delete('evidence/:id')
  @Permissions('checklist', 'delete')
  @ApiOperation({ summary: 'Remove evidence' })
  @ApiResponse({ status: 200, description: 'Evidence removed' })
  removeEvidence(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.checklistsService.removeEvidence(id, userId);
  }
}
