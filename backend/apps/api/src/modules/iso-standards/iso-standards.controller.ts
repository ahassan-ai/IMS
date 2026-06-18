import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsoStandardsService } from './iso-standards.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateIsoStandardDto } from './dto/create-iso-standard.dto';
import { UpdateIsoStandardDto } from './dto/update-iso-standard.dto';
import { CreateIsoClauseDto } from './dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from './dto/update-iso-clause.dto';

@ApiTags('ISO Standards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('iso-standards')
export class IsoStandardsController {
  constructor(private readonly isoStandardsService: IsoStandardsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new ISO standard' })
  @ApiResponse({ status: 201, description: 'ISO standard created' })
  create(@Body() dto: CreateIsoStandardDto) {
    return this.isoStandardsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all ISO standards' })
  @ApiResponse({ status: 200, description: 'ISO standards retrieved' })
  findAll() {
    return this.isoStandardsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ISO standard by ID' })
  @ApiResponse({ status: 200, description: 'ISO standard found' })
  @ApiResponse({ status: 404, description: 'ISO standard not found' })
  findOne(@Param('id') id: string) {
    return this.isoStandardsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an ISO standard' })
  @ApiResponse({ status: 200, description: 'ISO standard updated' })
  update(@Param('id') id: string, @Body() dto: UpdateIsoStandardDto) {
    return this.isoStandardsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an ISO standard' })
  @ApiResponse({ status: 200, description: 'ISO standard deleted' })
  remove(@Param('id') id: string) {
    return this.isoStandardsService.remove(id);
  }

  @Post(':standardId/clauses')
  @ApiOperation({ summary: 'Add a clause to an ISO standard' })
  @ApiResponse({ status: 201, description: 'Clause added' })
  addClause(@Param('standardId') standardId: string, @Body() dto: CreateIsoClauseDto) {
    return this.isoStandardsService.addClause(standardId, dto);
  }

  @Patch('clauses/:id')
  @ApiOperation({ summary: 'Update a clause' })
  @ApiResponse({ status: 200, description: 'Clause updated' })
  updateClause(@Param('id') id: string, @Body() dto: UpdateIsoClauseDto) {
    return this.isoStandardsService.updateClause(id, dto);
  }

  @Delete('clauses/:id')
  @ApiOperation({ summary: 'Delete a clause' })
  @ApiResponse({ status: 200, description: 'Clause deleted' })
  removeClause(@Param('id') id: string) {
    return this.isoStandardsService.removeClause(id);
  }

  @Get('clauses/all')
  @ApiOperation({ summary: 'Get all clauses' })
  @ApiResponse({ status: 200, description: 'Clauses retrieved' })
  findAllClauses() {
    return this.isoStandardsService.findAllClauses();
  }

  @Get(':standardId/clause-tree')
  @ApiOperation({ summary: 'Get clause tree for a standard' })
  @ApiResponse({ status: 200, description: 'Clause tree retrieved' })
  findClauseTree(@Param('standardId') standardId: string) {
    return this.isoStandardsService.findClauseTree(standardId);
  }
}
