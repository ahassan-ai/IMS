import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  createTemplate(@Body() dto: CreateChecklistTemplateDto) {
    return this.checklistsService.createTemplate(dto);
  }

  @Get('templates')
  findAllTemplates() {
    return this.checklistsService.findAllTemplates();
  }

  @Get('templates/:id')
  findOneTemplate(@Param('id') id: string) {
    return this.checklistsService.findOneTemplate(id);
  }

  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateChecklistTemplateDto) {
    return this.checklistsService.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  removeTemplate(@Param('id') id: string) {
    return this.checklistsService.removeTemplate(id);
  }

  @Post('templates/:id/clone')
  cloneTemplate(@Param('id') id: string, @Body() dto: CloneChecklistTemplateDto) {
    return this.checklistsService.cloneTemplate(id, dto.name);
  }

  @Post('templates/:templateId/sections')
  addSection(@Param('templateId') templateId: string, @Body() dto: any) {
    return this.checklistsService.addSection(templateId, dto);
  }

  @Patch('sections/:id')
  updateSection(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateSection(id, dto);
  }

  @Delete('sections/:id')
  removeSection(@Param('id') id: string) {
    return this.checklistsService.removeSection(id);
  }

  @Post('sections/:sectionId/questions')
  addQuestion(@Param('sectionId') sectionId: string, @Body() dto: any) {
    return this.checklistsService.addQuestion(sectionId, dto);
  }

  @Patch('questions/:id')
  updateQuestion(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateQuestion(id, dto);
  }

  @Delete('questions/:id')
  removeQuestion(@Param('id') id: string) {
    return this.checklistsService.removeQuestion(id);
  }

  @Post('responses')
  createResponse(@Body() dto: CreateChecklistResponseDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.createResponse(dto, userId);
  }

  @Post('responses/bulk')
  submitBulkResponses(@Body() dtos: CreateChecklistResponseDto[], @CurrentUser('id') userId: string) {
    return this.checklistsService.submitBulkResponses(dtos, userId);
  }

  @Patch('responses/:id')
  updateResponse(@Param('id') id: string, @Body() dto: any) {
    return this.checklistsService.updateResponse(id, dto);
  }

  @Get('audits/:auditId/responses')
  getResponsesByAudit(@Param('auditId') auditId: string) {
    return this.checklistsService.getResponsesByAudit(auditId);
  }

  @Post('responses/:responseId/evidence')
  addEvidence(@Param('responseId') responseId: string, @Body() dto: AddEvidenceDto, @CurrentUser('id') userId: string) {
    return this.checklistsService.addEvidence(responseId, dto, userId);
  }

  @Delete('evidence/:id')
  removeEvidence(@Param('id') id: string) {
    return this.checklistsService.removeEvidence(id);
  }
}
