import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { OhsService } from './ohs.service';
import {
  CreateOhsHazardDto, UpdateOhsHazardDto,
  CreateOhsIncidentDto, UpdateOhsIncidentDto,
  CreateOhsInvestigationDto, UpdateOhsInvestigationDto,
} from './dto/ohs.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('ohs')
export class OhsController {
  constructor(private readonly service: OhsService) {}

  @Permissions('ohs', 'write')
  @Post('hazards') createHazard(@Body() dto: CreateOhsHazardDto, @CurrentUser('id') userId: string) { return this.service.createHazard(dto, userId); }
  @Permissions('ohs', 'read')
  @Get('hazards') findAllHazards(@Query() pagination: PaginationDto) { return this.service.findAllHazards(pagination); }
  @Permissions('ohs', 'read')
  @Get('hazards/:id') findOneHazard(@Param('id') id: string) { return this.service.findOneHazard(id); }
  @Permissions('ohs', 'write')
  @Put('hazards/:id') updateHazard(@Param('id') id: string, @Body() dto: UpdateOhsHazardDto, @CurrentUser('id') userId: string) { return this.service.updateHazard(id, dto, userId); }
  @Permissions('ohs', 'write')
  @Post('hazards/:id/duplicate') duplicateHazard(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicateHazard(id, dto.name, userId); }
  @Permissions('ohs', 'delete')
  @Delete('hazards/:id') removeHazard(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeHazard(id, userId); }
  @Permissions('ohs', 'write')
  @Post('incidents') createIncident(@Body() dto: CreateOhsIncidentDto, @CurrentUser('id') userId: string) { return this.service.createIncident(dto, userId); }
  @Permissions('ohs', 'read')
  @Get('incidents') findAllIncidents(@Query() pagination: PaginationDto) { return this.service.findAllIncidents(pagination); }
  @Permissions('ohs', 'read')
  @Get('incidents/:id') findOneIncident(@Param('id') id: string) { return this.service.findOneIncident(id); }
  @Permissions('ohs', 'write')
  @Put('incidents/:id') updateIncident(@Param('id') id: string, @Body() dto: UpdateOhsIncidentDto, @CurrentUser('id') userId: string) { return this.service.updateIncident(id, dto, userId); }
  @Permissions('ohs', 'write')
  @Post('incidents/:id/duplicate') duplicateIncident(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicateIncident(id, dto.name, userId); }
  @Permissions('ohs', 'delete')
  @Delete('incidents/:id') removeIncident(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeIncident(id, userId); }
  @Permissions('ohs', 'write')
  @Post('investigations') createInvestigation(@Body() dto: CreateOhsInvestigationDto, @CurrentUser('id') userId: string) { return this.service.createInvestigation(dto, userId); }
  @Permissions('ohs', 'write')
  @Put('investigations/:id') updateInvestigation(@Param('id') id: string, @Body() dto: UpdateOhsInvestigationDto, @CurrentUser('id') userId: string) { return this.service.updateInvestigation(id, dto, userId); }
  @Permissions('ohs', 'read')
  @Get('incidents/:id/investigations') findInvestigations(@Param('id') id: string) { return this.service.findInvestigations(id); }
}
