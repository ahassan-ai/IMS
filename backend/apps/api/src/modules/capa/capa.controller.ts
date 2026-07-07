import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CapaService } from './capa.service';
import { CreateCapaDto } from './dto/create-capa.dto';
import { UpdateCapaDto } from './dto/update-capa.dto';
import { CapaFilterDto } from './dto/capa-filter.dto';
import { CreateActionDto } from './dto/create-action.dto';
import { CreateEffectivenessDto } from './dto/create-effectiveness.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { JwtUser } from '../../common/dto/jwt-user.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';

@ApiTags('CAPA')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('capa')
export class CapaController {
  constructor(private readonly capaService: CapaService) {}

  @Post()
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Create a new CAPA record' })
  @ApiResponse({ status: 201, description: 'CAPA record created' })
  create(@Body() dto: CreateCapaDto, @CurrentUser() user: JwtUser) {
    return this.capaService.create(dto, user.id);
  }

  @Get()
  @Permissions('capa', 'read')
  @ApiOperation({ summary: 'Get all CAPA records' })
  @ApiResponse({ status: 200, description: 'CAPA records retrieved' })
  findAll(@Query() filterDto: CapaFilterDto) {
    return this.capaService.findAll(filterDto);
  }

  @Get(':id')
  @Permissions('capa', 'read')
  @ApiOperation({ summary: 'Get CAPA record by ID' })
  @ApiResponse({ status: 200, description: 'CAPA record found' })
  @ApiResponse({ status: 404, description: 'CAPA record not found' })
  findOne(@Param('id') id: string) {
    return this.capaService.findOne(id);
  }

  @Patch(':id')
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Update a CAPA record' })
  @ApiResponse({ status: 200, description: 'CAPA record updated' })
  update(@Param('id') id: string, @Body() dto: UpdateCapaDto, @CurrentUser() user: JwtUser) {
    return this.capaService.update(id, dto, user.id);
  }

  @Patch(':id/status')
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Transition CAPA status' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser() user: JwtUser) {
    return this.capaService.updateStatus(id, status, user.id);
  }

  @Post(':id/actions')
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Add an action to a CAPA record' })
  @ApiResponse({ status: 201, description: 'Action added' })
  addAction(@Param('id') id: string, @Body() dto: CreateActionDto, @CurrentUser() user: JwtUser) {
    return this.capaService.addAction(id, dto, user.id);
  }

  @Get(':id/actions')
  @Permissions('capa', 'read')
  @ApiOperation({ summary: 'Get all actions for a CAPA record' })
  @ApiResponse({ status: 200, description: 'Actions retrieved' })
  getActions(@Param('id') id: string) {
    return this.capaService.getActions(id);
  }

  @Post(':id/effectiveness')
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Add effectiveness evaluation to a CAPA record' })
  @ApiResponse({ status: 201, description: 'Effectiveness evaluation added' })
  addEffectiveness(@Param('id') id: string, @Body() dto: CreateEffectivenessDto, @CurrentUser() user: JwtUser) {
    return this.capaService.addEffectivenessEvaluation(id, dto, user.id);
  }

  @Post(':id/duplicate')
  @Permissions('capa', 'write')
  @ApiOperation({ summary: 'Duplicate a CAPA record' })
  @ApiResponse({ status: 201, description: 'CAPA record duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.capaService.duplicate(id, dto.name);
  }

  @Delete(':id')
  @Permissions('capa', 'delete')
  @ApiOperation({ summary: 'Delete a CAPA record' })
  @ApiResponse({ status: 200, description: 'CAPA record deleted' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.capaService.remove(id, user.id);
  }
}
