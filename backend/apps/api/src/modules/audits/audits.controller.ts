import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuditsService } from './audits.service';
import { AuditParticipantsService } from './audit-participants.service';
import { AuditReportService } from './audit-report.service';
import { AuditSubEntityService } from './audit-sub-entity.service';
import { CreateAuditDto } from './dto/create-audit.dto';
import { UpdateAuditDto } from './dto/update-audit.dto';
import { AuditFilterDto } from './dto/audit-filter.dto';
import { AddAuditorDto } from './dto/add-auditor.dto';
import { AddAuditeeDto } from './dto/add-auditee.dto';
import { AddClauseDto } from './dto/add-clause.dto';
import { CreateAgendaDto } from './dto/create-agenda.dto';
import { CreateAuditRiskDto } from './dto/create-risk.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';
import { CreateActivityLogDto } from './dto/create-activity-log.dto';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Audits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audits')
export class AuditsController {
  constructor(
    private readonly auditsService: AuditsService,
    private readonly participantsService: AuditParticipantsService,
    private readonly reportService: AuditReportService,
    private readonly subEntityService: AuditSubEntityService,
  ) {}

  @Permissions('audit', 'write')
  @Post()
  @ApiOperation({ summary: 'Create a new audit' })
  @ApiResponse({ status: 201, description: 'Audit created' })
  create(@Body() dto: CreateAuditDto, @CurrentUser('id') userId: string) {
    return this.auditsService.create(dto, userId);
  }

  @Permissions('audit', 'read')
  @Get()
  @ApiOperation({ summary: 'Get all audits' })
  @ApiResponse({ status: 200, description: 'Audits retrieved' })
  findAll(@Query() filterDto: AuditFilterDto) {
    return this.auditsService.findAll(filterDto);
  }

  @Permissions('audit', 'read')
  @Get('stats/summary')
  @ApiOperation({ summary: 'Get audit statistics summary' })
  @ApiResponse({ status: 200, description: 'Audit stats retrieved' })
  getStats() {
    return this.auditsService.getStats();
  }

  @Permissions('audit', 'read')
  @Get(':id')
  @ApiOperation({ summary: 'Get audit by ID' })
  @ApiResponse({ status: 200, description: 'Audit found' })
  @ApiResponse({ status: 404, description: 'Audit not found' })
  findOne(@Param('id') id: string) {
    return this.auditsService.findOne(id);
  }

  @Permissions('audit', 'write')
  @Patch(':id')
  @ApiOperation({ summary: 'Update an audit' })
  @ApiResponse({ status: 200, description: 'Audit updated' })
  update(@Param('id') id: string, @Body() dto: UpdateAuditDto, @CurrentUser('id') userId: string) {
    return this.auditsService.update(id, dto, userId);
  }

  @Permissions('audit', 'delete')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete an audit' })
  @ApiResponse({ status: 200, description: 'Audit deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditsService.remove(id, userId);
  }

  @Permissions('audit', 'write')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update audit status' })
  @ApiResponse({ status: 200, description: 'Audit status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser('id') userId: string) {
    return this.auditsService.updateStatus(id, status, userId);
  }

  @Permissions('audit', 'write')
  @Post(':id/auditors')
  @ApiOperation({ summary: 'Add auditors to an audit' })
  @ApiResponse({ status: 201, description: 'Auditors added' })
  addAuditors(@Param('id') id: string, @Body() dto: AddAuditorDto, @CurrentUser('id') userId: string) {
    return this.participantsService.addAuditors(id, dto, userId);
  }

  @Permissions('audit', 'write')
  @Post(':id/auditees')
  @ApiOperation({ summary: 'Add auditees to an audit' })
  @ApiResponse({ status: 201, description: 'Auditees added' })
  addAuditees(@Param('id') id: string, @Body() dto: AddAuditeeDto, @CurrentUser('id') userId: string) {
    return this.participantsService.addAuditees(id, dto, userId);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/auditors/:auditorId')
  @ApiOperation({ summary: 'Remove an auditor from an audit' })
  @ApiResponse({ status: 200, description: 'Auditor removed' })
  removeAuditor(@Param('id') id: string, @Param('auditorId') auditorId: string, @CurrentUser('id') userId: string) {
    return this.participantsService.removeAuditor(id, auditorId, userId);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/auditees/:auditeeId')
  @ApiOperation({ summary: 'Remove an auditee from an audit' })
  @ApiResponse({ status: 200, description: 'Auditee removed' })
  removeAuditee(@Param('id') id: string, @Param('auditeeId') auditeeId: string, @CurrentUser('id') userId: string) {
    return this.participantsService.removeAuditee(id, auditeeId, userId);
  }

  @Permissions('audit', 'write')
  @Post(':id/clauses')
  @ApiOperation({ summary: 'Add clauses to an audit' })
  @ApiResponse({ status: 201, description: 'Clauses added' })
  addClauses(@Param('id') id: string, @Body() dto: AddClauseDto, @CurrentUser('id') userId: string) {
    return this.participantsService.addClauses(id, dto, userId);
  }

  @Permissions('audit', 'read')
  @Get(':id/report')
  @ApiOperation({ summary: 'Get audit report' })
  @ApiResponse({ status: 200, description: 'Audit report retrieved' })
  getReport(@Param('id') id: string) {
    return this.reportService.getReport(id);
  }

  @Permissions('audit', 'read')
  @Get(':id/agendas')
  @ApiOperation({ summary: 'Get audit agenda items' })
  @ApiResponse({ status: 200, description: 'Agenda items retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getAgendas(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.subEntityService.getAgendas(id, page, limit);
  }

  @Permissions('audit', 'write')
  @Post(':id/agendas')
  @ApiOperation({ summary: 'Add agenda item to an audit' })
  @ApiResponse({ status: 201, description: 'Agenda item added' })
  addAgenda(@Param('id') id: string, @Body() dto: CreateAgendaDto) {
    return this.subEntityService.addAgenda(id, dto);
  }

  @Permissions('audit', 'write')
  @Patch(':id/agendas/:agendaId')
  @ApiOperation({ summary: 'Update an audit agenda item' })
  @ApiResponse({ status: 200, description: 'Agenda item updated' })
  updateAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string, @Body() dto: CreateAgendaDto) {
    return this.subEntityService.updateAgenda(id, agendaId, dto);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/agendas/:agendaId')
  @ApiOperation({ summary: 'Remove an audit agenda item' })
  @ApiResponse({ status: 200, description: 'Agenda item removed' })
  removeAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string) {
    return this.subEntityService.removeAgenda(id, agendaId);
  }

  @Permissions('audit', 'write')
  @Post(':id/risks')
  @ApiOperation({ summary: 'Add risk to an audit' })
  @ApiResponse({ status: 201, description: 'Risk added' })
  addRisk(@Param('id') id: string, @Body() dto: CreateAuditRiskDto) {
    return this.subEntityService.addRisk(id, dto);
  }

  @Permissions('audit', 'write')
  @Patch(':id/risks/:riskId')
  @ApiOperation({ summary: 'Update an audit risk' })
  @ApiResponse({ status: 200, description: 'Risk updated' })
  updateRisk(@Param('id') id: string, @Param('riskId') riskId: string, @Body() dto: CreateAuditRiskDto) {
    return this.subEntityService.updateRisk(id, riskId, dto);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/risks/:riskId')
  @ApiOperation({ summary: 'Remove a risk from an audit' })
  @ApiResponse({ status: 200, description: 'Risk removed' })
  removeRisk(@Param('id') id: string, @Param('riskId') riskId: string) {
    return this.subEntityService.removeRisk(id, riskId);
  }

  @Permissions('audit', 'write')
  @Post(':id/follow-ups')
  @ApiOperation({ summary: 'Add follow-up to an audit' })
  @ApiResponse({ status: 201, description: 'Follow-up added' })
  addFollowUp(@Param('id') id: string, @Body() dto: CreateFollowUpDto) {
    return this.subEntityService.addFollowUp(id, dto);
  }

  @Permissions('audit', 'read')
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
    return this.subEntityService.getFollowUps(id, page, limit);
  }

  @Permissions('audit', 'write')
  @Patch(':id/follow-ups/:followUpId')
  @ApiOperation({ summary: 'Update an audit follow-up' })
  @ApiResponse({ status: 200, description: 'Follow-up updated' })
  updateFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string, @Body() dto: CreateFollowUpDto) {
    return this.subEntityService.updateFollowUp(id, followUpId, dto);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/follow-ups/:followUpId')
  @ApiOperation({ summary: 'Remove a follow-up from an audit' })
  @ApiResponse({ status: 200, description: 'Follow-up removed' })
  removeFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string) {
    return this.subEntityService.removeFollowUp(id, followUpId);
  }

  @Permissions('audit', 'write')
  @Post(':id/activity-logs')
  @ApiOperation({ summary: 'Add activity log to an audit' })
  @ApiResponse({ status: 201, description: 'Activity log added' })
  addActivityLog(@Param('id') id: string, @Body() dto: CreateActivityLogDto) {
    return this.subEntityService.addActivityLog(id, dto);
  }

  @Permissions('audit', 'read')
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
    return this.subEntityService.getActivityLogs(id, page, limit);
  }

  @Permissions('audit', 'write')
  @Post(':id/attachments')
  @ApiOperation({ summary: 'Add attachment to an audit' })
  @ApiResponse({ status: 201, description: 'Attachment added' })
  addAttachment(@Param('id') id: string, @Body() dto: CreateAttachmentDto) {
    return this.subEntityService.addAttachment(id, dto);
  }

  @Permissions('audit', 'read')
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
    return this.subEntityService.getAttachments(id, page, limit);
  }

  @Permissions('audit', 'delete')
  @Delete(':id/attachments/:attachmentId')
  @ApiOperation({ summary: 'Remove an attachment from an audit' })
  @ApiResponse({ status: 200, description: 'Attachment removed' })
  removeAttachment(@Param('id') id: string, @Param('attachmentId') attachmentId: string) {
    return this.subEntityService.removeAttachment(id, attachmentId);
  }

  @Permissions('audit', 'write')
  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate an audit' })
  @ApiResponse({ status: 201, description: 'Audit duplicated' })
  duplicate(@Param('id') id: string, @Body('name') name: string, @CurrentUser('id') userId: string) {
    return this.auditsService.duplicate(id, userId, name);
  }

  @Permissions('audit', 'write')
  @Post('recurring/generate')
  @ApiOperation({ summary: 'Generate recurring audits from completed recurring audits' })
  @ApiResponse({ status: 201, description: 'Recurring audits generated' })
  generateRecurring(@CurrentUser('id') userId: string) {
    return this.auditsService.generateRecurringAudits(userId);
  }
}
