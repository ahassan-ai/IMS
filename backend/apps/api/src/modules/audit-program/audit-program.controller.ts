import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Create a new audit program' })
  @ApiResponse({ status: 201, description: 'Audit program created' })
  create(@Body() dto: CreateAuditProgramDto, @CurrentUser('id') userId: string) {
    return this.auditProgramService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all audit programs' })
  @ApiResponse({ status: 200, description: 'Audit programs retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.auditProgramService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit program by ID' })
  @ApiResponse({ status: 200, description: 'Audit program found' })
  @ApiResponse({ status: 404, description: 'Audit program not found' })
  findOne(@Param('id') id: string) {
    return this.auditProgramService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program updated' })
  update(@Param('id') id: string, @Body() dto: UpdateAuditProgramDto) {
    return this.auditProgramService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an audit program' })
  @ApiResponse({ status: 200, description: 'Audit program deleted' })
  remove(@Param('id') id: string) {
    return this.auditProgramService.remove(id);
  }

  @Post(':id/generate-schedule')
  @ApiOperation({ summary: 'Generate audit schedule' })
  @ApiResponse({ status: 200, description: 'Audit schedule generated' })
  generateSchedule(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.auditProgramService.generateSchedule(id, userId);
  }

  @Get(':id/matrix')
  @ApiOperation({ summary: 'Get audit program matrix' })
  @ApiResponse({ status: 200, description: 'Audit matrix retrieved' })
  getMatrix(@Param('id') id: string) {
    return this.auditProgramService.getMatrix(id);
  }

  @Get(':id/resource-report')
  @ApiOperation({ summary: 'Get resource report for audit program' })
  @ApiResponse({ status: 200, description: 'Resource report retrieved' })
  getResourceReport(@Param('id') id: string) {
    return this.auditProgramService.getResourceReport(id);
  }
}
