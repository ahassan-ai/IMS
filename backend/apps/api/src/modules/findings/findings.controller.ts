import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FindingsService } from './findings.service';
import { CreateFindingDto } from './dto/create-finding.dto';
import { UpdateFindingDto } from './dto/update-finding.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Findings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('findings')
export class FindingsController {
  constructor(private readonly findingsService: FindingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new finding' })
  @ApiResponse({ status: 201, description: 'Finding created' })
  create(@Body() dto: CreateFindingDto, @CurrentUser() user: any) {
    return this.findingsService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all findings' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.findingsService.findAll(paginationDto);
  }

  @Get('by-audit/:auditId')
  @ApiOperation({ summary: 'Get findings by audit ID' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findByAudit(@Param('auditId') auditId: string) {
    return this.findingsService.findByAudit(auditId);
  }

  @Get('by-department/:departmentId')
  @ApiOperation({ summary: 'Get findings by department ID' })
  @ApiResponse({ status: 200, description: 'Findings retrieved' })
  findByDepartment(@Param('departmentId') departmentId: string) {
    return this.findingsService.findByDepartment(departmentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get finding by ID' })
  @ApiResponse({ status: 200, description: 'Finding found' })
  @ApiResponse({ status: 404, description: 'Finding not found' })
  findOne(@Param('id') id: string) {
    return this.findingsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a finding' })
  @ApiResponse({ status: 200, description: 'Finding updated' })
  update(@Param('id') id: string, @Body() dto: UpdateFindingDto, @CurrentUser() user: any) {
    return this.findingsService.update(id, dto, user.id);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Close a finding' })
  @ApiResponse({ status: 200, description: 'Finding closed' })
  close(@Param('id') id: string, @CurrentUser() user: any) {
    return this.findingsService.close(id, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a finding' })
  @ApiResponse({ status: 200, description: 'Finding deleted' })
  remove(@Param('id') id: string) {
    return this.findingsService.remove(id);
  }
}
