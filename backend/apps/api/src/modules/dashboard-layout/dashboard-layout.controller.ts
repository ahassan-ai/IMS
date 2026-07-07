import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardLayoutService } from './dashboard-layout.service';
import { CreateDashboardLayoutDto, UpdateDashboardLayoutDto } from './dto/dashboard-layout.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Dashboard Layout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('dashboard-layouts')
export class DashboardLayoutController {
  constructor(private service: DashboardLayoutService) {}

  @Get()
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get all dashboard layouts for current user' })
  findAll(@CurrentUser('id') userId: string) {
    return this.service.findByUser(userId);
  }

  @Get('default')
  @Permissions('dashboard', 'read')
  @ApiOperation({ summary: 'Get default dashboard layout' })
  findDefault(@CurrentUser('id') userId: string) {
    return this.service.findDefault(userId);
  }

  @Post()
  @Permissions('dashboard', 'write')
  @ApiOperation({ summary: 'Create a dashboard layout' })
  create(@Body() dto: CreateDashboardLayoutDto, @CurrentUser('id') userId: string) {
    return this.service.create(dto, userId);
  }

  @Patch(':id')
  @Permissions('dashboard', 'write')
  @ApiOperation({ summary: 'Update a dashboard layout' })
  update(@Param('id') id: string, @Body() dto: UpdateDashboardLayoutDto, @CurrentUser('id') userId: string) {
    return this.service.update(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('dashboard', 'delete')
  @ApiOperation({ summary: 'Delete a dashboard layout' })
  delete(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.delete(id, userId);
  }
}
