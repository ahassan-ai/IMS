import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @Permissions('organization', 'write')
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiResponse({ status: 201, description: 'Organization created' })
  create(@Body() dto: CreateOrganizationDto, @CurrentUser('id') userId: string) {
    return this.organizationsService.create(dto, userId);
  }

  @Get()
  @Permissions('organization', 'read')
  @ApiOperation({ summary: 'Get all organizations' })
  @ApiResponse({ status: 200, description: 'Organizations retrieved' })
  findAll() {
    return this.organizationsService.findAll();
  }

  @Get('active')
  @Permissions('organization', 'read')
  @ApiOperation({ summary: 'Get active organizations' })
  @ApiResponse({ status: 200, description: 'Active organizations retrieved' })
  getActive() {
    return this.organizationsService.getActive();
  }

  @Get(':id')
  @Permissions('organization', 'read')
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiResponse({ status: 200, description: 'Organization found' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  findOne(@Param('id') id: string) {
    return this.organizationsService.findOne(id);
  }

  @Get('code/:code')
  @Permissions('organization', 'read')
  @ApiOperation({ summary: 'Get organization by code' })
  @ApiResponse({ status: 200, description: 'Organization found' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  findByCode(@Param('code') code: string) {
    return this.organizationsService.findByCode(code);
  }

  @Patch(':id')
  @Permissions('organization', 'write')
  @ApiOperation({ summary: 'Update an organization' })
  @ApiResponse({ status: 200, description: 'Organization updated' })
  update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto, @CurrentUser('id') userId: string) {
    return this.organizationsService.update(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('organization', 'delete')
  @ApiOperation({ summary: 'Delete an organization' })
  @ApiResponse({ status: 200, description: 'Organization deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.organizationsService.remove(id, userId);
  }
}