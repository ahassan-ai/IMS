import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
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
  create(@Body() dto: CreateFindingDto, @CurrentUser() user: any) {
    return this.findingsService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all findings' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.findingsService.findAll(paginationDto);
  }

  @Get('by-audit/:auditId')
  @ApiOperation({ summary: 'Get findings by audit ID' })
  findByAudit(@Param('auditId') auditId: string) {
    return this.findingsService.findByAudit(auditId);
  }

  @Get('by-department/:departmentId')
  @ApiOperation({ summary: 'Get findings by department ID' })
  findByDepartment(@Param('departmentId') departmentId: string) {
    return this.findingsService.findByDepartment(departmentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get finding by ID' })
  findOne(@Param('id') id: string) {
    return this.findingsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a finding' })
  update(@Param('id') id: string, @Body() dto: UpdateFindingDto, @CurrentUser() user: any) {
    return this.findingsService.update(id, dto, user.id);
  }

  @Patch(':id/close')
  @ApiOperation({ summary: 'Close a finding' })
  close(@Param('id') id: string, @CurrentUser() user: any) {
    return this.findingsService.close(id, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a finding' })
  remove(@Param('id') id: string) {
    return this.findingsService.remove(id);
  }
}
