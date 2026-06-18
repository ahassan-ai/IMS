import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  create(@Body() dto: CreateIsoStandardDto) {
    return this.isoStandardsService.create(dto);
  }

  @Get()
  findAll() {
    return this.isoStandardsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.isoStandardsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateIsoStandardDto) {
    return this.isoStandardsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.isoStandardsService.remove(id);
  }

  @Post(':standardId/clauses')
  addClause(@Param('standardId') standardId: string, @Body() dto: CreateIsoClauseDto) {
    return this.isoStandardsService.addClause(standardId, dto);
  }

  @Patch('clauses/:id')
  updateClause(@Param('id') id: string, @Body() dto: UpdateIsoClauseDto) {
    return this.isoStandardsService.updateClause(id, dto);
  }

  @Delete('clauses/:id')
  removeClause(@Param('id') id: string) {
    return this.isoStandardsService.removeClause(id);
  }

  @Get('clauses/all')
  findAllClauses() {
    return this.isoStandardsService.findAllClauses();
  }

  @Get(':standardId/clause-tree')
  findClauseTree(@Param('standardId') standardId: string) {
    return this.isoStandardsService.findClauseTree(standardId);
  }
}
