import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TrainingService } from './training.service';
import {
  CreateTrainingPlanDto, UpdateTrainingPlanDto,
  CreateTrainingCourseDto, UpdateTrainingCourseDto,
  CreateTrainingEnrollmentDto, UpdateTrainingEnrollmentDto,
  CreateTrainingEvaluationDto,
} from './dto/training.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('training')
export class TrainingController {
  constructor(private readonly service: TrainingService) {}

  @Post('plans')
  @Permissions('training', 'write')
  createPlan(@Body() dto: CreateTrainingPlanDto, @CurrentUser('id') userId: string) { return this.service.createPlan(dto, userId); }

  @Get('plans')
  @Permissions('training', 'read')
  findAllPlans(@Query() pagination: PaginationDto) { return this.service.findAllPlans(pagination); }

  @Get('plans/:id')
  @Permissions('training', 'read')
  findOnePlan(@Param('id') id: string) { return this.service.findOnePlan(id); }

  @Put('plans/:id')
  @Permissions('training', 'write')
  updatePlan(@Param('id') id: string, @Body() dto: UpdateTrainingPlanDto, @CurrentUser('id') userId: string) { return this.service.updatePlan(id, dto, userId); }

  @Post('plans/:id/duplicate')
  @Permissions('training', 'write')
  duplicatePlan(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicatePlan(id, dto.name, userId); }

  @Delete('plans/:id')
  @Permissions('training', 'delete')
  removePlan(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removePlan(id, userId); }

  @Post('courses')
  @Permissions('training', 'write')
  createCourse(@Body() dto: CreateTrainingCourseDto, @CurrentUser('id') userId: string) { return this.service.createCourse(dto, userId); }

  @Get('plans/:id/courses')
  @Permissions('training', 'read')
  findCoursesByPlan(@Param('id') id: string) { return this.service.findCoursesByPlan(id); }

  @Put('courses/:id')
  @Permissions('training', 'write')
  updateCourse(@Param('id') id: string, @Body() dto: UpdateTrainingCourseDto, @CurrentUser('id') userId: string) { return this.service.updateCourse(id, dto, userId); }

  @Delete('courses/:id')
  @Permissions('training', 'delete')
  removeCourse(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeCourse(id, userId); }

  @Post('enrollments')
  @Permissions('training', 'write')
  enroll(@Body() dto: CreateTrainingEnrollmentDto, @CurrentUser('id') userId: string) { return this.service.enroll(dto, userId); }

  @Put('enrollments/:id')
  @Permissions('training', 'write')
  updateEnrollment(@Param('id') id: string, @Body() dto: UpdateTrainingEnrollmentDto, @CurrentUser('id') userId: string) { return this.service.updateEnrollment(id, dto, userId); }

  @Get('courses/:id/enrollments')
  @Permissions('training', 'read')
  findEnrollmentsByCourse(@Param('id') id: string) { return this.service.findEnrollmentsByCourse(id); }

  @Post('evaluations')
  @Permissions('training', 'write')
  addEvaluation(@Body() dto: CreateTrainingEvaluationDto, @CurrentUser('id') userId: string) { return this.service.addEvaluation(dto, userId); }
}
