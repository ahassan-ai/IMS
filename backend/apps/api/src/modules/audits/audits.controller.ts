import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuditsService } from './audits.service';
import { CreateAuditDto } from './dto/create-audit.dto';
import { UpdateAuditDto } from './dto/update-audit.dto';
import { AddAuditorDto } from './dto/add-auditor.dto';
import { AddClauseDto } from './dto/add-clause.dto';
import { CreateAgendaDto } from './dto/create-agenda.dto';
import { CreateRiskDto } from './dto/create-risk.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';
import { CreateActivityLogDto } from './dto/create-activity-log.dto';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Audits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audits')
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new audit' })
  @ApiResponse({ status: 201, description: 'Audit created' })
  create(@Body() dto: CreateAuditDto, @CurrentUser('id') userId: string) {
    return this.auditsService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all audits' })
  @ApiResponse({ status: 200, description: 'Audits retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.auditsService.findAll(page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit by ID' })
  @ApiResponse({ status: 200, description: 'Audit found' })
  @ApiResponse({ status: 404, description: 'Audit not found' })
  findOne(@Param('id') id: string) {
    return this.auditsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an audit' })
  @ApiResponse({ status: 200, description: 'Audit updated' })
  update(@Param('id') id: string, @Body() dto: UpdateAuditDto) {
    return this.auditsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an audit' })
  @ApiResponse({ status: 200, description: 'Audit deleted' })
  remove(@Param('id') id: string) {
    return this.auditsService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update audit status' })
  @ApiResponse({ status: 200, description: 'Audit status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser('id') userId: string) {
    return this.auditsService.updateStatus(id, status, userId);
  }

  @Post(':id/auditors')
  @ApiOperation({ summary: 'Add auditors to an audit' })
  @ApiResponse({ status: 201, description: 'Auditors added' })
  addAuditors(@Param('id') id: string, @Body() dto: AddAuditorDto) {
    return this.auditsService.addAuditors(id, dto);
  }

  @Post(':id/clauses')
  @ApiOperation({ summary: 'Add clauses to an audit' })
  @ApiResponse({ status: 201, description: 'Clauses added' })
  addClauses(@Param('id') id: string, @Body() dto: AddClauseDto) {
    return this.auditsService.addClauses(id, dto);
  }

  @Get(':id/report')
  @ApiOperation({ summary: 'Get audit report' })
  @ApiResponse({ status: 200, description: 'Audit report retrieved' })
  getReport(@Param('id') id: string) {
    return this.auditsService.getReport(id);
  }

  @Post(':id/agendas')
  @ApiOperation({ summary: 'Add agenda item to an audit' })
  @ApiResponse({ status: 201, description: 'Agenda item added' })
  addAgenda(@Param('id') id: string, @Body() dto: CreateAgendaDto) {
    return this.auditsService.addAgenda(id, dto);
  }

  @Patch(':id/agendas/:agendaId')
  @ApiOperation({ summary: 'Update an audit agenda item' })
  @ApiResponse({ status: 200, description: 'Agenda item updated' })
  updateAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string, @Body() dto: CreateAgendaDto) {
    return this.auditsService.updateAgenda(id, agendaId, dto);
  }

  @Delete(':id/agendas/:agendaId')
  @ApiOperation({ summary: 'Remove an audit agenda item' })
  @ApiResponse({ status: 200, description: 'Agenda item removed' })
  removeAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string) {
    return this.auditsService.removeAgenda(id, agendaId);
  }

  @Post(':id/risks')
  @ApiOperation({ summary: 'Add risk to an audit' })
  @ApiResponse({ status: 201, description: 'Risk added' })
  addRisk(@Param('id') id: string, @Body() dto: CreateRiskDto) {
    return this.auditsService.addRisk(id, dto);
  }

  @Patch(':id/risks/:riskId')
  @ApiOperation({ summary: 'Update an audit risk' })
  @ApiResponse({ status: 200, description: 'Risk updated' })
  updateRisk(@Param('id') id: string, @Param('riskId') riskId: string, @Body() dto: CreateRiskDto) {
    return this.auditsService.updateRisk(id, riskId, dto);
  }

  @Delete(':id/risks/:riskId')
  @ApiOperation({ summary: 'Remove a risk from an audit' })
  @ApiResponse({ status: 200, description: 'Risk removed' })
  removeRisk(@Param('id') id: string, @Param('riskId') riskId: string) {
    return this.auditsService.removeRisk(id, riskId);
  }

  @Post(':id/follow-ups')
  @ApiOperation({ summary: 'Add follow-up to an audit' })
  @ApiResponse({ status: 201, description: 'Follow-up added' })
  addFollowUp(@Param('id') id: string, @Body() dto: CreateFollowUpDto) {
    return this.auditsService.addFollowUp(id, dto);
  }

  @Get(':id/follow-ups')
  @ApiOperation({ summary: 'Get audit follow-ups' })
  @ApiResponse({ status: 200, description: 'Follow-ups retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getFollowUps(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.auditsService.getFollowUps(id, page, limit);
  }

  @Patch(':id/follow-ups/:followUpId')
  @ApiOperation({ summary: 'Update an audit follow-up' })
  @ApiResponse({ status: 200, description: 'Follow-up updated' })
  updateFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string, @Body() dto: CreateFollowUpDto) {
    return this.auditsService.updateFollowUp(id, followUpId, dto);
  }

  @Delete(':id/follow-ups/:followUpId')
  @ApiOperation({ summary: 'Remove a follow-up from an audit' })
  @ApiResponse({ status: 200, description: 'Follow-up removed' })
  removeFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string) {
    return this.auditsService.removeFollowUp(id, followUpId);
  }

  @Post(':id/activity-logs')
  @ApiOperation({ summary: 'Add activity log to an audit' })
  @ApiResponse({ status: 201, description: 'Activity log added' })
  addActivityLog(@Param('id') id: string, @Body() dto: CreateActivityLogDto) {
    return this.auditsService.addActivityLog(id, dto);
  }

  @Get(':id/activity-logs')
  @ApiOperation({ summary: 'Get audit activity logs' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getActivityLogs(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.auditsService.getActivityLogs(id, page, limit);
  }

  @Post(':id/attachments')
  @ApiOperation({ summary: 'Add attachment to an audit' })
  @ApiResponse({ status: 201, description: 'Attachment added' })
  addAttachment(@Param('id') id: string, @Body() dto: CreateAttachmentDto) {
    return this.auditsService.addAttachment(id, dto);
  }

  @Get(':id/attachments')
  @ApiOperation({ summary: 'Get audit attachments' })
  @ApiResponse({ status: 200, description: 'Attachments retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getAttachments(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.auditsService.getAttachments(id, page, limit);
  }

  @Delete(':id/attachments/:attachmentId')
  @ApiOperation({ summary: 'Remove an attachment from an audit' })
  @ApiResponse({ status: 200, description: 'Attachment removed' })
  removeAttachment(@Param('id') id: string, @Param('attachmentId') attachmentId: string) {
    return this.auditsService.removeAttachment(id, attachmentId);
  }
}
