import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RootCauseAnalysisService } from './root-cause-analysis.service';
import { CreateRootCauseAnalysisDto } from './dto/create-root-cause-analysis.dto';
import { UpdateRootCauseAnalysisDto } from './dto/update-root-cause-analysis.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Root Cause Analysis')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('root-cause-analysis')
export class RootCauseAnalysisController {
  constructor(private readonly service: RootCauseAnalysisService) {}

  @Post()
  @ApiOperation({ summary: 'Create a root cause analysis' })
  @ApiResponse({ status: 201, description: 'Root cause analysis created' })
  create(@Body() dto: CreateRootCauseAnalysisDto, @CurrentUser('id') userId: string) {
    return this.service.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all root cause analyses' })
  @ApiResponse({ status: 200, description: 'Root cause analyses retrieved' })
  @ApiQuery({ name: 'sourceType', required: false })
  @ApiQuery({ name: 'sourceId', required: false })
  findAll(@Query('sourceType') sourceType?: string, @Query('sourceId') sourceId?: string) {
    return this.service.findAll(sourceType, sourceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get root cause analysis by ID' })
  @ApiResponse({ status: 200, description: 'Root cause analysis found' })
  @ApiResponse({ status: 404, description: 'Root cause analysis not found' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a root cause analysis' })
  @ApiResponse({ status: 200, description: 'Root cause analysis updated' })
  update(@Param('id') id: string, @Body() dto: UpdateRootCauseAnalysisDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a root cause analysis' })
  @ApiResponse({ status: 200, description: 'Root cause analysis deleted' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
