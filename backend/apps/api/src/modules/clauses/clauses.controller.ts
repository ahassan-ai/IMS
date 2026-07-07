import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ClausesService } from './clauses.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CreateIsoClauseDto } from '../iso-standards/dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from '../iso-standards/dto/update-iso-clause.dto';
import { IsoClauseFilterDto } from '../iso-standards/dto/iso-clause-filter.dto';

@ApiTags('Clauses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('clauses')
export class ClausesController {
  constructor(private readonly clausesService: ClausesService) {}

  @Get()
  @Permissions('clause', 'read')
  @ApiOperation({ summary: 'Get all clauses with pagination and filtering' })
  @ApiResponse({ status: 200, description: 'Clauses retrieved' })
  findAll(@Query() dto: IsoClauseFilterDto) {
    return this.clausesService.findAll(dto);
  }

  @Get('tree')
  @Permissions('clause', 'read')
  @ApiOperation({ summary: 'Get clause tree for a standard' })
  @ApiResponse({ status: 200, description: 'Clause tree retrieved' })
  findTree(@Query('standardId') standardId: string) {
    return this.clausesService.findTree(standardId);
  }

  @Get(':id')
  @Permissions('clause', 'read')
  @ApiOperation({ summary: 'Get clause by ID' })
  @ApiResponse({ status: 200, description: 'Clause found' })
  @ApiResponse({ status: 404, description: 'Clause not found' })
  findOne(@Param('id') id: string) {
    return this.clausesService.findOne(id);
  }

  @Post()
  @Permissions('clause', 'write')
  @ApiOperation({ summary: 'Create a new clause' })
  @ApiResponse({ status: 201, description: 'Clause created' })
  create(@Body() dto: CreateIsoClauseDto & { standardId: string }, @CurrentUser('id') userId: string) {
    return this.clausesService.create(dto.standardId, dto, userId);
  }

  @Patch(':id')
  @Permissions('clause', 'write')
  @ApiOperation({ summary: 'Update a clause' })
  @ApiResponse({ status: 200, description: 'Clause updated' })
  update(@Param('id') id: string, @Body() dto: UpdateIsoClauseDto, @CurrentUser('id') userId: string) {
    return this.clausesService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('clause', 'write')
  @ApiOperation({ summary: 'Duplicate a clause' })
  @ApiResponse({ status: 201, description: 'Clause duplicated' })
  duplicate(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.clausesService.duplicate(id, userId);
  }

  @Delete(':id')
  @Permissions('clause', 'delete')
  @ApiOperation({ summary: 'Delete a clause' })
  @ApiResponse({ status: 200, description: 'Clause deleted' })
  remove(@Param('id') id: string) {
    return this.clausesService.remove(id);
  }
}
