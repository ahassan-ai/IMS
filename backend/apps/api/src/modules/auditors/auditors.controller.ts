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
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  create(@Body() dto: CreateAuditorDto) {
    return this.auditorsService.create(dto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.auditorsService.findAll(paginationDto);
  }

  @Get('available')
  findAvailable(@Query() dto: AvailableAuditorQueryDto) {
    return this.auditorsService.findAvailable(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.auditorsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAuditorDto) {
    return this.auditorsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.auditorsService.remove(id);
  }

  @Get(':id/certifications')
  getCertifications(@Param('id') id: string) {
    return this.auditorsService.getCertifications(id);
  }

  @Post(':id/certifications')
  addCertification(@Param('id') id: string, @Body() dto: AddCertificationDto) {
    return this.auditorsService.addCertification(id, dto);
  }

  @Get(':id/training')
  getTraining(@Param('id') id: string) {
    return this.auditorsService.getTraining(id);
  }

  @Post(':id/training')
  addTraining(@Param('id') id: string, @Body() dto: AddTrainingDto) {
    return this.auditorsService.addTraining(id, dto);
  }

  @Get(':id/competence')
  getCompetence(@Param('id') id: string) {
    return this.auditorsService.getCompetence(id);
  }

  @Post(':id/competence')
  addCompetence(@Param('id') id: string, @Body() dto: AddCompetenceDto) {
    return this.auditorsService.addCompetence(id, dto);
  }
}
