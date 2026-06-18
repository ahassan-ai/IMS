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
import { AuditorsService } from './auditors.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateAuditorDto,
  UpdateAuditorDto,
  AddCertificationDto,
  AddTrainingDto,
  AddCompetenceDto,
  AvailableAuditorQueryDto,
} from './dto/create-auditor.dto';

@ApiTags('Auditors')
@ApiBearerAuth()
@Controller('auditors')
export class AuditorsController {
  constructor(private auditorsService: AuditorsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new auditor' })
  @ApiResponse({ status: 201, description: 'Auditor created' })
  create(@Body() dto: CreateAuditorDto) {
    return this.auditorsService.create(dto);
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
  update(@Param('id') id: string, @Body() dto: UpdateAuditorDto) {
    return this.auditorsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an auditor' })
  @ApiResponse({ status: 200, description: 'Auditor deleted' })
  remove(@Param('id') id: string) {
    return this.auditorsService.remove(id);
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
}
