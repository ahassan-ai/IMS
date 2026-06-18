import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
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
  create(@Body() dto: CreateAuditDto, @CurrentUser('id') userId: string) {
    return this.auditsService.create(dto, userId);
  }

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.auditsService.findAll(page, limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.auditsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAuditDto) {
    return this.auditsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.auditsService.remove(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser('id') userId: string) {
    return this.auditsService.updateStatus(id, status, userId);
  }

  @Post(':id/auditors')
  addAuditors(@Param('id') id: string, @Body() dto: AddAuditorDto) {
    return this.auditsService.addAuditors(id, dto);
  }

  @Post(':id/clauses')
  addClauses(@Param('id') id: string, @Body() dto: AddClauseDto) {
    return this.auditsService.addClauses(id, dto);
  }

  @Get(':id/report')
  getReport(@Param('id') id: string) {
    return this.auditsService.getReport(id);
  }

  @Post(':id/agendas')
  addAgenda(@Param('id') id: string, @Body() dto: CreateAgendaDto) {
    return this.auditsService.addAgenda(id, dto);
  }

  @Patch(':id/agendas/:agendaId')
  updateAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string, @Body() dto: CreateAgendaDto) {
    return this.auditsService.updateAgenda(id, agendaId, dto);
  }

  @Delete(':id/agendas/:agendaId')
  removeAgenda(@Param('id') id: string, @Param('agendaId') agendaId: string) {
    return this.auditsService.removeAgenda(id, agendaId);
  }

  @Post(':id/risks')
  addRisk(@Param('id') id: string, @Body() dto: CreateRiskDto) {
    return this.auditsService.addRisk(id, dto);
  }

  @Patch(':id/risks/:riskId')
  updateRisk(@Param('id') id: string, @Param('riskId') riskId: string, @Body() dto: CreateRiskDto) {
    return this.auditsService.updateRisk(id, riskId, dto);
  }

  @Delete(':id/risks/:riskId')
  removeRisk(@Param('id') id: string, @Param('riskId') riskId: string) {
    return this.auditsService.removeRisk(id, riskId);
  }

  @Post(':id/follow-ups')
  addFollowUp(@Param('id') id: string, @Body() dto: CreateFollowUpDto) {
    return this.auditsService.addFollowUp(id, dto);
  }

  @Get(':id/follow-ups')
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
  updateFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string, @Body() dto: CreateFollowUpDto) {
    return this.auditsService.updateFollowUp(id, followUpId, dto);
  }

  @Delete(':id/follow-ups/:followUpId')
  removeFollowUp(@Param('id') id: string, @Param('followUpId') followUpId: string) {
    return this.auditsService.removeFollowUp(id, followUpId);
  }

  @Post(':id/activity-logs')
  addActivityLog(@Param('id') id: string, @Body() dto: CreateActivityLogDto) {
    return this.auditsService.addActivityLog(id, dto);
  }

  @Get(':id/activity-logs')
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
  addAttachment(@Param('id') id: string, @Body() dto: CreateAttachmentDto) {
    return this.auditsService.addAttachment(id, dto);
  }

  @Get(':id/attachments')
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
  removeAttachment(@Param('id') id: string, @Param('attachmentId') attachmentId: string) {
    return this.auditsService.removeAttachment(id, attachmentId);
  }
}
