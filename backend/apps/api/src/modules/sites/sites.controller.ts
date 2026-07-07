import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create-site.dto';
import { UpdateSiteDto } from './dto/update-site.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Sites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Post()
  @Permissions('site', 'write')
  @ApiOperation({ summary: 'Create a new site' })
  @ApiResponse({ status: 201, description: 'Site created' })
  create(@Body() dto: CreateSiteDto) {
    return this.sitesService.create(dto);
  }

  @Get()
  @Permissions('site', 'read')
  @ApiOperation({ summary: 'Get all sites' })
  @ApiResponse({ status: 200, description: 'Sites retrieved' })
  findAll() {
    return this.sitesService.findAll();
  }

  @Get(':id')
  @Permissions('site', 'read')
  @ApiOperation({ summary: 'Get site by ID' })
  @ApiResponse({ status: 200, description: 'Site found' })
  @ApiResponse({ status: 404, description: 'Site not found' })
  findOne(@Param('id') id: string) {
    return this.sitesService.findOne(id);
  }

  @Patch(':id')
  @Permissions('site', 'write')
  @ApiOperation({ summary: 'Update a site' })
  @ApiResponse({ status: 200, description: 'Site updated' })
  update(@Param('id') id: string, @Body() dto: UpdateSiteDto) {
    return this.sitesService.update(id, dto);
  }

  @Post(':id/duplicate')
  @Permissions('site', 'write')
  @ApiOperation({ summary: 'Duplicate a site' })
  @ApiResponse({ status: 201, description: 'Site duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.sitesService.duplicate(id, dto.name);
  }

  @Delete(':id')
  @Permissions('site', 'delete')
  @ApiOperation({ summary: 'Delete a site' })
  @ApiResponse({ status: 200, description: 'Site deleted' })
  remove(@Param('id') id: string) {
    return this.sitesService.remove(id);
  }
}
