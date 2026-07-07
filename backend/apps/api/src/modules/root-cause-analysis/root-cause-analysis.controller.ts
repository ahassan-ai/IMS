import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RootCauseAnalysisService } from './root-cause-analysis.service';
import { CreateRootCauseAnalysisDto } from './dto/create-root-cause-analysis.dto';
import { UpdateRootCauseAnalysisDto } from './dto/update-root-cause-analysis.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Root Cause Analysis')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('root-cause-analysis')
export class RootCauseAnalysisController {
  constructor(private readonly service: RootCauseAnalysisService) {}

  @Post()
  @Permissions('root_cause_analysis', 'write')
  @ApiOperation({ summary: 'Create a root cause analysis' })
  @ApiResponse({ status: 201, description: 'Root cause analysis created' })
  create(@Body() dto: CreateRootCauseAnalysisDto, @CurrentUser('id') userId: string) {
    return this.service.create(dto, userId);
  }

  @Get()
  @Permissions('root_cause_analysis', 'read')
  @ApiOperation({ summary: 'Get all root cause analyses' })
  @ApiResponse({ status: 200, description: 'Root cause analyses retrieved' })
  @ApiQuery({ name: 'sourceType', required: false })
  @ApiQuery({ name: 'sourceId', required: false })
  findAll(@Query('sourceType') sourceType?: string, @Query('sourceId') sourceId?: string) {
    return this.service.findAll(sourceType, sourceId);
  }

  @Get(':id')
  @Permissions('root_cause_analysis', 'read')
  @ApiOperation({ summary: 'Get root cause analysis by ID' })
  @ApiResponse({ status: 200, description: 'Root cause analysis found' })
  @ApiResponse({ status: 404, description: 'Root cause analysis not found' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('root_cause_analysis', 'write')
  @ApiOperation({ summary: 'Update a root cause analysis' })
  @ApiResponse({ status: 200, description: 'Root cause analysis updated' })
  update(@Param('id') id: string, @Body() dto: UpdateRootCauseAnalysisDto, @CurrentUser('id') userId: string) {
    return this.service.update(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('root_cause_analysis', 'delete')
  @ApiOperation({ summary: 'Delete a root cause analysis' })
  @ApiResponse({ status: 200, description: 'Root cause analysis deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.remove(id, userId);
  }
}
