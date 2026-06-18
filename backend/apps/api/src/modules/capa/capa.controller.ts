import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CapaService } from './capa.service';
import { CreateCapaDto } from './dto/create-capa.dto';
import { UpdateCapaDto } from './dto/update-capa.dto';
import { CreateActionDto } from './dto/create-action.dto';
import { CreateEffectivenessDto } from './dto/create-effectiveness.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('CAPA')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('capa')
export class CapaController {
  constructor(private readonly capaService: CapaService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new CAPA record' })
  create(@Body() dto: CreateCapaDto, @CurrentUser() user: any) {
    return this.capaService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all CAPA records' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.capaService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get CAPA record by ID' })
  findOne(@Param('id') id: string) {
    return this.capaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a CAPA record' })
  update(@Param('id') id: string, @Body() dto: UpdateCapaDto, @CurrentUser() user: any) {
    return this.capaService.update(id, dto, user.id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Transition CAPA status (identified→investigation→action_planned→in_progress→verification→closed)' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser() user: any) {
    return this.capaService.updateStatus(id, status, user.id);
  }

  @Post(':id/actions')
  @ApiOperation({ summary: 'Add an action to a CAPA record' })
  addAction(@Param('id') id: string, @Body() dto: CreateActionDto, @CurrentUser() user: any) {
    return this.capaService.addAction(id, dto, user.id);
  }

  @Get(':id/actions')
  @ApiOperation({ summary: 'Get all actions for a CAPA record' })
  getActions(@Param('id') id: string) {
    return this.capaService.getActions(id);
  }

  @Post(':id/effectiveness')
  @ApiOperation({ summary: 'Add effectiveness evaluation to a CAPA record' })
  addEffectiveness(@Param('id') id: string, @Body() dto: CreateEffectivenessDto, @CurrentUser() user: any) {
    return this.capaService.addEffectivenessEvaluation(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a CAPA record' })
  remove(@Param('id') id: string) {
    return this.capaService.remove(id);
  }
}
