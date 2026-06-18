import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuditProgramService } from './audit-program.service';
import { CreateAuditProgramDto } from './dto/create-audit-program.dto';
import { UpdateAuditProgramDto } from './dto/update-audit-program.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Audit Programs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit-programs')
export class AuditProgramController {
  constructor(private readonly auditProgramService: AuditProgramService) {}

  @Post()
  create(@Body() dto: CreateAuditProgramDto, @CurrentUser('id') userId: string) {
    return this.auditProgramService.create(dto, userId);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.auditProgramService.findAll(paginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.auditProgramService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAuditProgramDto) {
    return this.auditProgramService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.auditProgramService.remove(id);
  }

  @Post(':id/generate-schedule')
  generateSchedule(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.generateSchedule(id, userId);
  }

  @Get(':id/matrix')
  getMatrix(@Param('id') id: string) {
    return this.auditProgramService.getMatrix(id);
  }

  @Get(':id/resource-report')
  getResourceReport(@Param('id') id: string) {
    return this.auditProgramService.getResourceReport(id);
  }
}
