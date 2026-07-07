import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FindingsService } from './findings.service';
import { CreateFindingDto } from './dto/create-finding.dto';
import { UpdateFindingDto } from './dto/update-finding.dto';
import { FindingFilterDto } from './dto/finding-filter.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtUser } from '../../common/dto/jwt-user.dto';
@ApiTags('Findings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('findings')
export class FindingsController {
  constructor(private readonly findingsService: FindingsService) {}

  @Post()
  @Permissions('finding', 'write')
  @ApiOperation({ summary: 'Create a new finding' })
  @ApiResponse({ status: 201, description: 'Finding created' })
  create(@Body() dto: CreateFindingDto, @CurrentUser() user: JwtUser) {
    return this.findingsService.create(dto, user.id);
  }

  @Get()
  @Permissions('finding', 'read')
  @ApiOperation({ summary: 'Get all findings' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findAll(@Query() filterDto: FindingFilterDto) {
    return this.findingsService.findAll(filterDto);
  }

  @Get('by-audit/:auditId')
  @Permissions('finding', 'read')
  @ApiOperation({ summary: 'Get findings by audit ID' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findByAudit(@Param('auditId') auditId: string) {
    return this.findingsService.findByAudit(auditId);
  }

  @Get('by-department/:departmentId')
  @Permissions('finding', 'read')
  @ApiOperation({ summary: 'Get findings by department ID' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findByDepartment(@Param('departmentId') departmentId: string) {
    return this.findingsService.findByDepartment(departmentId);
  }

  @Get(':id')
  @Permissions('finding', 'read')
  @ApiOperation({ summary: 'Get finding by ID' })
  @ApiResponse({ status: 200, description: 'Finding found' })
  @ApiResponse({ status: 404, description: 'Finding not found' })
  findOne(@Param('id') id: string) {
    return this.findingsService.findOne(id);
  }

  @Patch(':id')
  @Permissions('finding', 'write')
  @ApiOperation({ summary: 'Update a finding' })
  @ApiResponse({ status: 200, description: 'Finding updated' })
  update(@Param('id') id: string, @Body() dto: UpdateFindingDto, @CurrentUser() user: JwtUser) {
    return this.findingsService.update(id, dto, user.id);
  }

  @Patch(':id/close')
  @Permissions('finding', 'write')
  @ApiOperation({ summary: 'Close a finding' })
  @ApiResponse({ status: 200, description: 'Finding closed' })
  close(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.findingsService.close(id, user.id);
  }

  @Post(':id/duplicate')
  @Permissions('finding', 'write')
  @ApiOperation({ summary: 'Duplicate a finding' })
  @ApiResponse({ status: 201, description: 'Finding duplicated' })
  duplicate(@Param('id') id: string) {
    return this.findingsService.duplicate(id);
  }

  @Delete(':id')
  @Permissions('finding', 'delete')
  @ApiOperation({ summary: 'Delete a finding' })
  @ApiResponse({ status: 200, description: 'Finding deleted' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.findingsService.remove(id, user.id);
  }
}
