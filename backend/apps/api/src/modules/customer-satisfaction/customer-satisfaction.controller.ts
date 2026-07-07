import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CustomerSatisfactionService } from './customer-satisfaction.service';
import { CreateSurveyDto, UpdateSurveyDto, CreateSurveyResponseDto, CreateGapAnalysisDto } from './dto/customer-satisfaction.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('customer-satisfaction')
export class CustomerSatisfactionController {
  constructor(private readonly service: CustomerSatisfactionService) {}

  @Post('surveys') @Permissions('customer_satisfaction', 'write') createSurvey(@Body() dto: CreateSurveyDto, @CurrentUser('id') userId: string) { return this.service.createSurvey(dto, userId); }
  @Get('surveys') @Permissions('customer_satisfaction', 'read') findAllSurveys(@Query() pagination: PaginationDto) { return this.service.findAllSurveys(pagination); }
  @Get('surveys/:id') @Permissions('customer_satisfaction', 'read') findOneSurvey(@Param('id') id: string) { return this.service.findOneSurvey(id); }
  @Put('surveys/:id') @Permissions('customer_satisfaction', 'write') updateSurvey(@Param('id') id: string, @Body() dto: UpdateSurveyDto, @CurrentUser('id') userId: string) { return this.service.updateSurvey(id, dto, userId); }
  @Post('surveys/:id/duplicate') @Permissions('customer_satisfaction', 'write') duplicateSurvey(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicateSurvey(id, dto.name, userId); }
  @Delete('surveys/:id') @Permissions('customer_satisfaction', 'delete') removeSurvey(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeSurvey(id, userId); }
  @Post('responses') @Permissions('customer_satisfaction', 'write') addResponse(@Body() dto: CreateSurveyResponseDto, @CurrentUser('id') userId: string) { return this.service.addResponse(dto, userId); }
  @Get('surveys/:id/responses') @Permissions('customer_satisfaction', 'read') findResponses(@Param('id') id: string) { return this.service.findResponses(id); }
  @Post('gap-analyses') @Permissions('customer_satisfaction', 'write') createGapAnalysis(@Body() dto: CreateGapAnalysisDto, @CurrentUser('id') userId: string) { return this.service.createGapAnalysis(dto, userId); }
  @Get('surveys/:id/gap-analyses') @Permissions('customer_satisfaction', 'read') findGapAnalyses(@Param('id') id: string) { return this.service.findGapAnalyses(id); }
}
