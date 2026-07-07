import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsoStandardsService } from './iso-standards.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { StatusDto } from '../../common/dto/status.dto';
import { CreateIsoStandardDto } from './dto/create-iso-standard.dto';
import { UpdateIsoStandardDto } from './dto/update-iso-standard.dto';
import { CreateIsoClauseDto } from './dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from './dto/update-iso-clause.dto';
import { IsoStandardFilterDto } from './dto/iso-standard-filter.dto';
import { IsoClauseFilterDto } from './dto/iso-clause-filter.dto';

@ApiTags('ISO Standards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('iso-standards')
export class IsoStandardsController {
  constructor(private readonly isoStandardsService: IsoStandardsService) {}

  @Post()
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Create a new ISO standard' })
  @ApiResponse({ status: 201, description: 'ISO standard created' })
  create(@Body() dto: CreateIsoStandardDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.create(dto, userId);
  }

  @Get()
  @Permissions('iso_standard', 'read')
  @ApiOperation({ summary: 'Get all ISO standards' })
  @ApiResponse({ status: 200, description: 'ISO standards retrieved' })
  findAll(@Query() dto: IsoStandardFilterDto) {
    return this.isoStandardsService.findAll(dto);
  }

  @Get(':id')
  @Permissions('iso_standard', 'read')
  @ApiOperation({ summary: 'Get ISO standard by ID' })
  @ApiResponse({ status: 200, description: 'ISO standard found' })
  @ApiResponse({ status: 404, description: 'ISO standard not found' })
  findOne(@Param('id') id: string) {
    return this.isoStandardsService.findOne(id);
  }

  @Patch(':id')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Update an ISO standard' })
  @ApiResponse({ status: 200, description: 'ISO standard updated' })
  update(@Param('id') id: string, @Body() dto: UpdateIsoStandardDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Duplicate an ISO standard' })
  @ApiResponse({ status: 201, description: 'ISO standard duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.duplicate(id, dto.name, userId);
  }

  @Patch(':id/status')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Update ISO standard status' })
  @ApiResponse({ status: 200, description: 'ISO standard status updated' })
  updateStatus(@Param('id') id: string, @Body() dto: StatusDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.updateStatus(id, dto.status, userId);
  }

  @Delete(':id')
  @Permissions('iso_standard', 'delete')
  @ApiOperation({ summary: 'Delete an ISO standard' })
  @ApiResponse({ status: 200, description: 'ISO standard deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.remove(id, userId);
  }

  @Post(':standardId/clauses')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Add a clause to an ISO standard' })
  @ApiResponse({ status: 201, description: 'Clause added' })
  addClause(@Param('standardId') standardId: string, @Body() dto: CreateIsoClauseDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.addClause(standardId, dto, userId);
  }

  @Patch('clauses/:id')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Update a clause' })
  @ApiResponse({ status: 200, description: 'Clause updated' })
  updateClause(@Param('id') id: string, @Body() dto: UpdateIsoClauseDto, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.updateClause(id, dto, userId);
  }

  @Post('clauses/:id/duplicate')
  @Permissions('iso_standard', 'write')
  @ApiOperation({ summary: 'Duplicate a clause' })
  @ApiResponse({ status: 201, description: 'Clause duplicated' })
  duplicateClause(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.duplicateClause(id, userId);
  }

  @Delete('clauses/:id')
  @Permissions('iso_standard', 'delete')
  @ApiOperation({ summary: 'Delete a clause' })
  @ApiResponse({ status: 200, description: 'Clause deleted' })
  removeClause(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.isoStandardsService.removeClause(id, userId);
  }

  @Get('clauses/all')
  @Permissions('iso_standard', 'read')
  @ApiOperation({ summary: 'Get all clauses with pagination and filtering' })
  @ApiResponse({ status: 200, description: 'Clauses retrieved' })
  findAllClauses(@Query() dto: IsoClauseFilterDto) {
    return this.isoStandardsService.findAllClauses(dto);
  }

  @Get(':standardId/clause-tree')
  @Permissions('iso_standard', 'read')
  @ApiOperation({ summary: 'Get clause tree for a standard' })
  @ApiResponse({ status: 200, description: 'Clause tree retrieved' })
  findClauseTree(@Param('standardId') standardId: string) {
    return this.isoStandardsService.findClauseTree(standardId);
  }
}
