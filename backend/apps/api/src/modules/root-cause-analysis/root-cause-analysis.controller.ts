import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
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
  create(@Body() dto: CreateRootCauseAnalysisDto, @CurrentUser('id') userId: string) {
    return this.service.create(dto, userId);
  }

  @Get()
  @ApiQuery({ name: 'sourceType', required: false })
  @ApiQuery({ name: 'sourceId', required: false })
  findAll(@Query('sourceType') sourceType?: string, @Query('sourceId') sourceId?: string) {
    return this.service.findAll(sourceType, sourceId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRootCauseAnalysisDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
