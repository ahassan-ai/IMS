import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogFilterDto } from './dto/activity-log.dto';

@ApiTags('Activity Log')
@ApiBearerAuth()
@Controller('activity-logs')
export class ActivityLogController {
  constructor(private activityLogService: ActivityLogService) {}

  @Get()
  @ApiOperation({ summary: 'Get all activity logs' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  findAll(@Query() filter: ActivityLogFilterDto) {
    return this.activityLogService.findAll(filter);
  }

  @Get(':entityType/:entityId')
  @ApiOperation({ summary: 'Get activity logs by entity' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.activityLogService.findByEntity(entityType, entityId);
  }
}
