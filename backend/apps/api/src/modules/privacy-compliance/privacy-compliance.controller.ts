import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrivacyComplianceService } from './privacy-compliance.service';
import { CreateDataProcessingRecordDto, UpdateDataProcessingRecordDto, DataProcessingRecordFilterDto } from './dto/data-processing-record.dto';
import { CreateConsentRecordDto, ConsentRecordFilterDto } from './dto/consent-record.dto';
import { CreateDataSubjectRequestDto, UpdateDataSubjectRequestDto, DataSubjectRequestFilterDto } from './dto/data-subject-request.dto';
import { CreatePrivacyImpactAssessmentDto, UpdatePrivacyImpactAssessmentDto, PrivacyImpactAssessmentFilterDto } from './dto/privacy-impact-assessment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Privacy Compliance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('privacy-compliance')
export class PrivacyComplianceController {
  constructor(private readonly service: PrivacyComplianceService) {}

  @Get('summary')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get privacy compliance summary' })
  getSummary() {
    return this.service.getComplianceSummary();
  }

  @Post('data-processing-records')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Create data processing record' })
  createDPR(@Body() dto: CreateDataProcessingRecordDto, @CurrentUser('id') userId: string) {
    return this.service.createDPR(dto, userId);
  }

  @Get('data-processing-records')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get data processing records' })
  findDPR(@Query() filter: DataProcessingRecordFilterDto) {
    return this.service.findDPR(filter);
  }

  @Get('data-processing-records/:id')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get data processing record by ID' })
  findDPROne(@Param('id') id: string) {
    return this.service.findDPROne(id);
  }

  @Patch('data-processing-records/:id')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Update data processing record' })
  updateDPR(@Param('id') id: string, @Body() dto: UpdateDataProcessingRecordDto, @CurrentUser('id') userId: string) {
    return this.service.updateDPR(id, dto, userId);
  }

  @Delete('data-processing-records/:id')
  @Permissions('privacy', 'delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete data processing record' })
  removeDPR(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.removeDPR(id, userId);
  }

  @Post('consents')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Create consent record' })
  createConsent(@Body() dto: CreateConsentRecordDto, @CurrentUser('id') userId: string) {
    return this.service.createConsent(dto, userId);
  }

  @Get('consents')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get consent records' })
  findConsents(@Query() filter: ConsentRecordFilterDto) {
    return this.service.findConsents(filter);
  }

  @Post('consents/:id/revoke')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Revoke consent' })
  revokeConsent(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.revokeConsent(id, userId);
  }

  @Post('data-subject-requests')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Create data subject request' })
  createDSR(@Body() dto: CreateDataSubjectRequestDto, @CurrentUser('id') userId: string) {
    return this.service.createDSR(dto, userId);
  }

  @Get('data-subject-requests')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get data subject requests' })
  findDSRs(@Query() filter: DataSubjectRequestFilterDto) {
    return this.service.findDSRs(filter);
  }

  @Get('data-subject-requests/:id')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get data subject request by ID' })
  findDSROne(@Param('id') id: string) {
    return this.service.findDSROne(id);
  }

  @Patch('data-subject-requests/:id')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Update data subject request' })
  updateDSR(@Param('id') id: string, @Body() dto: UpdateDataSubjectRequestDto, @CurrentUser('id') userId: string) {
    return this.service.updateDSR(id, dto, userId);
  }

  @Post('privacy-impact-assessments')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Create privacy impact assessment' })
  createPIA(@Body() dto: CreatePrivacyImpactAssessmentDto, @CurrentUser('id') userId: string) {
    return this.service.createPIA(dto, userId);
  }

  @Get('privacy-impact-assessments')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get privacy impact assessments' })
  findPIAs(@Query() filter: PrivacyImpactAssessmentFilterDto) {
    return this.service.findPIAs(filter);
  }

  @Get('privacy-impact-assessments/:id')
  @Permissions('privacy', 'read')
  @ApiOperation({ summary: 'Get privacy impact assessment by ID' })
  findPIAOne(@Param('id') id: string) {
    return this.service.findPIAOne(id);
  }

  @Patch('privacy-impact-assessments/:id')
  @Permissions('privacy', 'write')
  @ApiOperation({ summary: 'Update privacy impact assessment' })
  updatePIA(@Param('id') id: string, @Body() dto: UpdatePrivacyImpactAssessmentDto, @CurrentUser('id') userId: string) {
    return this.service.updatePIA(id, dto, userId);
  }
}
