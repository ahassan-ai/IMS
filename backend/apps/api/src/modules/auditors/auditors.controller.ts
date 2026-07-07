import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuditorsService } from './auditors.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CreateAuditorDto,
  UpdateAuditorDto,
  AddCertificationDto,
  UpdateCertificationDto,
  AddTrainingDto,
  UpdateTrainingDto,
  AddCompetenceDto,
  UpdateCompetenceDto,
  AvailableAuditorQueryDto,
  UpdateStatusDto,
} from './dto/create-auditor.dto';

@ApiTags('Auditors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('auditors')
export class AuditorsController {
  constructor(private auditorsService: AuditorsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new auditor' })
  @ApiResponse({ status: 201, description: 'Auditor created' })
  create(@Body() dto: CreateAuditorDto, @CurrentUser('id') userId: string) {
    return this.auditorsService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all auditors' })
  @ApiResponse({ status: 200, description: 'Auditors retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.auditorsService.findAll(paginationDto);
  }

  @Get('available')
  @ApiOperation({ summary: 'Find available auditors' })
  @ApiResponse({ status: 200, description: 'Available auditors retrieved' })
  findAvailable(@Query() dto: AvailableAuditorQueryDto) {
    return this.auditorsService.findAvailable(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get auditor by ID' })
  @ApiResponse({ status: 200, description: 'Auditor found' })
  @ApiResponse({ status: 404, description: 'Auditor not found' })
  findOne(@Param('id') id: string) {
    return this.auditorsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an auditor' })
  @ApiResponse({ status: 200, description: 'Auditor updated' })
  update(@Param('id') id: string, @Body() dto: UpdateAuditorDto, @CurrentUser('id') userId: string) {
    return this.auditorsService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate an auditor' })
  @ApiResponse({ status: 201, description: 'Auditor duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.auditorsService.duplicate(id, dto.name);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update auditor status' })
  @ApiResponse({ status: 200, description: 'Auditor status updated' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto, @CurrentUser('id') userId: string) {
    return this.auditorsService.updateStatus(id, dto.status, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an auditor' })
  @ApiResponse({ status: 200, description: 'Auditor deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditorsService.remove(id, userId);
  }

  @Get(':id/certifications')
  @ApiOperation({ summary: 'Get auditor certifications' })
  @ApiResponse({ status: 200, description: 'Certifications retrieved' })
  getCertifications(@Param('id') id: string) {
    return this.auditorsService.getCertifications(id);
  }

  @Post(':id/certifications')
  @ApiOperation({ summary: 'Add a certification to an auditor' })
  @ApiResponse({ status: 201, description: 'Certification added' })
  addCertification(@Param('id') id: string, @Body() dto: AddCertificationDto) {
    return this.auditorsService.addCertification(id, dto);
  }

  @Patch(':id/certifications/:certId')
  @ApiOperation({ summary: 'Update a certification' })
  @ApiResponse({ status: 200, description: 'Certification updated' })
  updateCertification(
    @Param('id') id: string,
    @Param('certId') certId: string,
    @Body() dto: UpdateCertificationDto,
  ) {
    return this.auditorsService.updateCertification(id, certId, dto);
  }

  @Delete(':id/certifications/:certId')
  @ApiOperation({ summary: 'Delete a certification' })
  @ApiResponse({ status: 200, description: 'Certification deleted' })
  removeCertification(@Param('id') id: string, @Param('certId') certId: string) {
    return this.auditorsService.removeCertification(id, certId);
  }

  @Get(':id/training')
  @ApiOperation({ summary: 'Get auditor training records' })
  @ApiResponse({ status: 200, description: 'Training records retrieved' })
  getTraining(@Param('id') id: string) {
    return this.auditorsService.getTraining(id);
  }

  @Post(':id/training')
  @ApiOperation({ summary: 'Add training record to an auditor' })
  @ApiResponse({ status: 201, description: 'Training record added' })
  addTraining(@Param('id') id: string, @Body() dto: AddTrainingDto) {
    return this.auditorsService.addTraining(id, dto);
  }

  @Patch(':id/training/:trainingId')
  @ApiOperation({ summary: 'Update a training record' })
  @ApiResponse({ status: 200, description: 'Training record updated' })
  updateTraining(
    @Param('id') id: string,
    @Param('trainingId') trainingId: string,
    @Body() dto: UpdateTrainingDto,
  ) {
    return this.auditorsService.updateTraining(id, trainingId, dto);
  }

  @Delete(':id/training/:trainingId')
  @ApiOperation({ summary: 'Delete a training record' })
  @ApiResponse({ status: 200, description: 'Training record deleted' })
  removeTraining(@Param('id') id: string, @Param('trainingId') trainingId: string) {
    return this.auditorsService.removeTraining(id, trainingId);
  }

  @Get(':id/competence')
  @ApiOperation({ summary: 'Get auditor competence records' })
  @ApiResponse({ status: 200, description: 'Competence records retrieved' })
  getCompetence(@Param('id') id: string) {
    return this.auditorsService.getCompetence(id);
  }

  @Post(':id/competence')
  @ApiOperation({ summary: 'Add competence record to an auditor' })
  @ApiResponse({ status: 201, description: 'Competence record added' })
  addCompetence(@Param('id') id: string, @Body() dto: AddCompetenceDto) {
    return this.auditorsService.addCompetence(id, dto);
  }

  @Patch(':id/competence/:compId')
  @ApiOperation({ summary: 'Update a competence record' })
  @ApiResponse({ status: 200, description: 'Competence record updated' })
  updateCompetence(
    @Param('id') id: string,
    @Param('compId') compId: string,
    @Body() dto: UpdateCompetenceDto,
  ) {
    return this.auditorsService.updateCompetence(id, compId, dto);
  }

  @Delete(':id/competence/:compId')
  @ApiOperation({ summary: 'Delete a competence record' })
  @ApiResponse({ status: 200, description: 'Competence record deleted' })
  removeCompetence(@Param('id') id: string, @Param('compId') compId: string) {
    return this.auditorsService.removeCompetence(id, compId);
  }
}
