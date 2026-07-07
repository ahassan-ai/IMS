import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuditProgramService } from './audit-program.service';
import { CreateAuditProgramDto } from './dto/create-audit-program.dto';
import { UpdateAuditProgramDto } from './dto/update-audit-program.dto';
import { AuditProgramFilterDto } from './dto/audit-program-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DuplicateDto } from '../../common/dto/duplicate.dto';

@ApiTags('Audit Programs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audit-programs')
export class AuditProgramController {
  constructor(private readonly auditProgramService: AuditProgramService) {}

  @Permissions('program', 'write')
  @Post()
  @ApiOperation({ summary: 'Create a new audit program' })
  @ApiResponse({ status: 201, description: 'Audit program created' })
  create(@Body() dto: CreateAuditProgramDto, @CurrentUser('id') userId: string) {
    return this.auditProgramService.create(dto, userId);
  }

  @Permissions('program', 'read')
  @Get()
  @ApiOperation({ summary: 'Get all audit programs' })
  @ApiResponse({ status: 200, description: 'Audit programs retrieved' })
  findAll(@Query() filterDto: AuditProgramFilterDto) {
    return this.auditProgramService.findAll(filterDto);
  }

  @Permissions('program', 'read')
  @Get(':id')
  @ApiOperation({ summary: 'Get audit program by ID' })
  @ApiResponse({ status: 200, description: 'Audit program found' })
  @ApiResponse({ status: 404, description: 'Audit program not found' })
  findOne(@Param('id') id: string) {
    return this.auditProgramService.findOne(id);
  }

  @Permissions('program', 'write')
  @Patch(':id')
  @ApiOperation({ summary: 'Update an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program updated' })
  update(@Param('id') id: string, @Body() dto: UpdateAuditProgramDto) {
    return this.auditProgramService.update(id, dto);
  }

  @Permissions('program', 'write')
  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate an audit program' })
  @ApiResponse({ status: 201, description: 'Audit program duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.auditProgramService.duplicate(id, dto.name);
  }

  @Permissions('program', 'write')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.remove(id, userId);
  }

  @Permissions('program', 'write')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update audit program status' })
  @ApiResponse({ status: 200, description: 'Audit program status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.auditProgramService.updateStatus(id, status);
  }

  @Permissions('program', 'write')
  @Post(':id/generate-schedule')
  @ApiOperation({ summary: 'Generate audit schedule' })
  @ApiResponse({ status: 200, description: 'Audit schedule generated' })
  generateSchedule(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.generateSchedule(id, userId);
  }

  @Permissions('program', 'write')
  @Post(':id/create-audits')
  @ApiOperation({ summary: 'Create audits from program schedule' })
  @ApiResponse({ status: 201, description: 'Audits created from schedule' })
  createAuditsFromSchedule(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.createAuditsFromSchedule(id, userId);
  }

  @Permissions('program', 'read')
  @Get(':id/stats')
  @ApiOperation({ summary: 'Get audit program statistics' })
  @ApiResponse({ status: 200, description: 'Audit program statistics retrieved' })
  getProgramStats(@Param('id') id: string) {
    return this.auditProgramService.getProgramStats(id);
  }

  @Permissions('program', 'read')
  @Get(':id/matrix')
  @ApiOperation({ summary: 'Get audit program matrix' })
  @ApiResponse({ status: 200, description: 'Audit matrix retrieved' })
  getMatrix(@Param('id') id: string) {
    return this.auditProgramService.getMatrix(id);
  }

  @Permissions('program', 'read')
  @Get(':id/resource-report')
  @ApiOperation({ summary: 'Get resource report for audit program' })
  @ApiResponse({ status: 200, description: 'Resource report retrieved' })
  getResourceReport(@Param('id') id: string) {
    return this.auditProgramService.getResourceReport(id);
  }

  @Permissions('program', 'read')
  @Get(':departmentId/previous-audit-results')
  @ApiOperation({ summary: 'Get previous audit results for a department' })
  @ApiResponse({ status: 200, description: 'Previous audit results retrieved' })
  getPreviousAuditResults(@Param('departmentId') departmentId: string) {
    return this.auditProgramService.getPreviousAuditResults(departmentId);
  }

  @Permissions('program', 'write')
  @Patch(':id/review')
  @ApiOperation({ summary: 'Review an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program reviewed' })
  @ApiBody({ schema: { properties: { comments: { type: 'string' } } } })
  reviewProgram(
    @Param('id') id: string,
    @Body('comments') comments: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.auditProgramService.reviewProgram(id, userId, comments);
  }

  @Permissions('program', 'write')
  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program approved' })
  approveProgram(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.approveProgram(id, userId);
  }
}
