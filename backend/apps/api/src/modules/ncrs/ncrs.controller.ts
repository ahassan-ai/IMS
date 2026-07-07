import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { NcrsService } from './ncrs.service';
import { CreateNcrDto } from './dto/create-ncr.dto';
import { UpdateNcrDto } from './dto/update-ncr.dto';
import { NcrFilterDto } from './dto/ncr-filter.dto';
import { CreateInvestigationDto } from './dto/create-investigation.dto';
import { CreateVerificationDto } from './dto/create-verification.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { JwtUser } from '../../common/dto/jwt-user.dto';
@ApiTags('NCRs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('ncrs')
export class NcrsController {
  constructor(private readonly ncrsService: NcrsService) {}

  @Post()
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Create a new NCR from a finding' })
  @ApiResponse({ status: 201, description: 'NCR created' })
  create(@Body() dto: CreateNcrDto, @CurrentUser() user: JwtUser) {
    return this.ncrsService.create(dto, user.id);
  }

  @Get()
  @Permissions('ncr', 'read')
  @ApiOperation({ summary: 'Get all NCRs' })
  @ApiResponse({ status: 200, description: 'NCRs retrieved' })
  findAll(@Query() filterDto: NcrFilterDto) {
    return this.ncrsService.findAll(filterDto);
  }

  @Get(':id')
  @Permissions('ncr', 'read')
  @ApiOperation({ summary: 'Get NCR by ID' })
  @ApiResponse({ status: 200, description: 'NCR found' })
  @ApiResponse({ status: 404, description: 'NCR not found' })
  findOne(@Param('id') id: string) {
    return this.ncrsService.findOne(id);
  }

  @Patch(':id')
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Update an NCR' })
  @ApiResponse({ status: 200, description: 'NCR updated' })
  update(@Param('id') id: string, @Body() dto: UpdateNcrDto, @CurrentUser() user: JwtUser) {
    return this.ncrsService.update(id, dto, user.id);
  }

  @Patch(':id/status')
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Transition NCR status' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser() user: JwtUser) {
    return this.ncrsService.updateStatus(id, status, user.id);
  }

  @Post(':id/investigation')
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Add investigation to an NCR' })
  @ApiResponse({ status: 201, description: 'Investigation added' })
  addInvestigation(@Param('id') id: string, @Body() dto: CreateInvestigationDto, @CurrentUser() user: JwtUser) {
    return this.ncrsService.addInvestigation(id, dto, user.id);
  }

  @Post(':id/verification')
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Add verification to an NCR' })
  @ApiResponse({ status: 201, description: 'Verification added' })
  addVerification(@Param('id') id: string, @Body() dto: CreateVerificationDto, @CurrentUser() user: JwtUser) {
    return this.ncrsService.addVerification(id, dto, user.id);
  }

  @Post(':id/duplicate')
  @Permissions('ncr', 'write')
  @ApiOperation({ summary: 'Duplicate an NCR' })
  @ApiResponse({ status: 201, description: 'NCR duplicated' })
  duplicate(@Param('id') id: string) {
    return this.ncrsService.duplicate(id);
  }

  @Delete(':id')
  @Permissions('ncr', 'delete')
  @ApiOperation({ summary: 'Delete an NCR' })
  @ApiResponse({ status: 200, description: 'NCR deleted' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.ncrsService.remove(id, user.id);
  }
}
