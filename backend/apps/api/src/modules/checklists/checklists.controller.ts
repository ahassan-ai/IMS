import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChecklistsService } from './checklists.service';
import { CreateChecklistTemplateDto } from './dto/create-checklist-template.dto';
import { UpdateChecklistTemplateDto } from './dto/update-checklist-template.dto';
import { CloneChecklistTemplateDto } from './dto/clone-checklist-template.dto';
import { CreateChecklistResponseDto } from './dto/create-checklist-response.dto';
import { AddEvidenceDto } from './dto/add-evidence.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Checklists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('checklists')
export class ChecklistsController {
  constructor(private readonly checklistsService: ChecklistsService) {}

  @Post('templates')
  @ApiOperation({ summary: 'Create a checklist template' })
  @ApiResponse({ status: 201, description: 'Checklist template created' })
  createTemplate(@Body() dto: CreateChecklistTemplateDto) {
    return this.checklistsService.createTemplate(dto);
  }

  @Get('templates')
  @ApiOperation({ summary: 'Get all checklist templates' })
  @ApiResponse({ status: 200, description: 'Checklist templates retrieved' })
  findAllTemplates() {
    return this.checklistsService.findAllTemplates();
  }

  @Get('templates/:id')
  @ApiOperation({ summary: 'Get checklist template by ID' })
  @ApiResponse({ status: 200, description: 'Checklist template found' })
  @ApiResponse({ status: 404, description: 'Checklist template not found' })
  findOneTemplate(@Param('id') id: string) {
    return this.checklistsService.findOneTemplate(id);
  }

  @Patch('templates/:id')
  @ApiOperation({ summary: 'Update a checklist template' })
  @ApiResponse({ status: 200, description: 'Checklist template updated' })
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateChecklistTemplateDto) {
    return this.checklistsService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  @ApiOperation({ summary: 'Delete a checklist template' })
  @ApiResponse({ status: 200, description: 'Checklist template deleted' })
  removeTemplate(@Param('id') id: string) {
    return this.checklistsService.removeTemplate(id);
  }

  @Post('templates/:id/clone')
  @ApiOperation({ summary: 'Clone a checklist template' })
  @ApiResponse({ status: 201, description: 'Checklist template cloned' })
  cloneTemplate(@Param('id') id: string, @Body() dto: CloneChecklistTemplateDto) {
    return this.checklistsService.cloneTemplate(id, dto.name);
  }

  @Post('templates/:templateId/sections')
  @ApiOperation({ summary: 'Add a section to a template' })
  @ApiResponse({ status: 201, description: 'Section added' })
  addSection(@Param('templateId') templateId: string, @Body() dto: any) {
    return this.checklistsService.addSection(templateId, dto);
  }

  @Patch('sections/:id')
  @ApiOperation({ summary: 'Update a checklist section' })
  @ApiResponse({ status: 200, description: 'Section updated' })
  updateSection(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateSection(id, dto);
  }

  @Delete('sections/:id')
  @ApiOperation({ summary: 'Delete a checklist section' })
  @ApiResponse({ status: 200, description: 'Section deleted' })
  removeSection(@Param('id') id: string) {
    return this.checklistsService.removeSection(id);
  }

  @Post('sections/:sectionId/questions')
  @ApiOperation({ summary: 'Add a question to a section' })
  @ApiResponse({ status: 201, description: 'Question added' })
  addQuestion(@Param('sectionId') sectionId: string, @Body() dto: any) {
    return this.checklistsService.addQuestion(sectionId, dto);
  }

  @Patch('questions/:id')
  @ApiOperation({ summary: 'Update a checklist question' })
  @ApiResponse({ status: 200, description: 'Question updated' })
  updateQuestion(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateQuestion(id, dto);
  }

  @Delete('questions/:id')
  @ApiOperation({ summary: 'Delete a checklist question' })
  @ApiResponse({ status: 200, description: 'Question deleted' })
  removeQuestion(@Param('id') id: string) {
    return this.checklistsService.removeQuestion(id);
  }

  @Post('responses')
  @ApiOperation({ summary: 'Create a checklist response' })
  @ApiResponse({ status: 201, description: 'Checklist response created' })
  createResponse(@Body() dto: CreateChecklistResponseDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.createResponse(dto, userId);
  }

  @Post('responses/bulk')
  @ApiOperation({ summary: 'Submit bulk checklist responses' })
  @ApiResponse({ status: 201, description: 'Bulk responses submitted' })
  submitBulkResponses(@Body() dtos: CreateChecklistResponseDto[], @CurrentUser('id') userId: string) {
    return this.checklistsService.submitBulkResponses(dtos, userId);
  }

  @Patch('responses/:id')
  @ApiOperation({ summary: 'Update a checklist response' })
  @ApiResponse({ status: 200, description: 'Checklist response updated' })
  updateResponse(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateResponse(id, dto);
  }

  @Get('audits/:auditId/responses')
  @ApiOperation({ summary: 'Get responses for an audit' })
  @ApiResponse({ status: 200, description: 'Audit responses retrieved' })
  getResponsesByAudit(@Param('auditId') auditId: string) {
    return this.checklistsService.getResponsesByAudit(auditId);
  }

  @Post('responses/:responseId/evidence')
  @ApiOperation({ summary: 'Add evidence to a response' })
  @ApiResponse({ status: 201, description: 'Evidence added' })
  addEvidence(@Param('responseId') responseId: string, @Body() dto: AddEvidenceDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.addEvidence(responseId, dto, userId);
  }

  @Delete('evidence/:id')
  @ApiOperation({ summary: 'Remove evidence' })
  @ApiResponse({ status: 200, description: 'Evidence removed' })
  removeEvidence(@Param('id') id: string) {
    return this.checklistsService.removeEvidence(id);
  }
}
