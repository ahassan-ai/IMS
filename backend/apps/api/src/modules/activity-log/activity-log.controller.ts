import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogFilterDto } from './dto/activity-log.dto';

@ApiTags('Activity Log')
@ApiBearerAuth()
@Controller('activity-logs')
export class ActivityLogController {
  constructor(private activityLogService: ActivityLogService) {}

  @Get()
  findAll(@Query() filter: ActivityLogFilterDto) {
    return this.activityLogService.findAll(filter);
  }

  @Get(':entityType/:entityId')
  findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.activityLogService.findByEntity(entityType, entityId);
  }
}
