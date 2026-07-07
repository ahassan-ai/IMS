import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { CreateMeetingDto, UpdateMeetingDto, CreateMeetingMinuteDto, UpdateMeetingMinuteDto } from './dto/meeting.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('meetings')
export class MeetingsController {
  constructor(private readonly service: MeetingsService) {}

  @Post() @Permissions('meeting', 'write') create(@Body() dto: CreateMeetingDto, @CurrentUser('id') userId: string) { return this.service.create(dto, userId); }
  @Get() @Permissions('meeting', 'read') findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }
  @Get(':id') @Permissions('meeting', 'read') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Put(':id') @Permissions('meeting', 'write') update(@Param('id') id: string, @Body() dto: UpdateMeetingDto, @CurrentUser('id') userId: string) { return this.service.update(id, dto, userId); }
  @Post(':id/duplicate') @Permissions('meeting', 'write') duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicate(id, dto.name, userId); }
  @Delete(':id') @Permissions('meeting', 'delete') remove(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.remove(id, userId); }
  @Post(':id/minutes') @Permissions('meeting', 'write') addMinute(@Param('id') id: string, @Body() dto: CreateMeetingMinuteDto, @CurrentUser('id') userId: string) { return this.service.addMinute({ ...dto, meetingId: id }, userId); }
  @Get(':id/minutes') @Permissions('meeting', 'read') findMinutes(@Param('id') id: string) { return this.service.findMinutes(id); }
  @Put('minutes/:id') @Permissions('meeting', 'write') updateMinute(@Param('id') id: string, @Body() dto: UpdateMeetingMinuteDto, @CurrentUser('id') userId: string) { return this.service.updateMinute(id, dto, userId); }
  @Delete('minutes/:id') @Permissions('meeting', 'delete') removeMinute(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeMinute(id, userId); }
}
