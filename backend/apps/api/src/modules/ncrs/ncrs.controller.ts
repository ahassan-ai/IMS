import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { NcrsService } from './ncrs.service';
import { CreateNcrDto } from './dto/create-ncr.dto';
import { UpdateNcrDto } from './dto/update-ncr.dto';
import { CreateInvestigationDto } from './dto/create-investigation.dto';
import { CreateVerificationDto } from './dto/create-verification.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('NCRs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ncrs')
export class NcrsController {
  constructor(private readonly ncrsService: NcrsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new NCR from a finding' })
  @ApiResponse({ status: 201, description: 'NCR created' })
  create(@Body() dto: CreateNcrDto) {
    return this.ncrsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all NCRs' })
  @ApiResponse({ status: 200, description: 'NCRs retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.ncrsService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get NCR by ID' })
  @ApiResponse({ status: 200, description: 'NCR found' })
  @ApiResponse({ status: 404, description: 'NCR not found' })
  findOne(@Param('id') id: string) {
    return this.ncrsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an NCR' })
  @ApiResponse({ status: 200, description: 'NCR updated' })
  update(@Param('id') id: string, @Body() dto: UpdateNcrDto) {
    return this.ncrsService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Transition NCR status' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser() user: any) {
    return this.ncrsService.updateStatus(id, status, user.id);
  }

  @Post(':id/investigation')
  @ApiOperation({ summary: 'Add investigation to an NCR' })
  @ApiResponse({ status: 201, description: 'Investigation added' })
  addInvestigation(@Param('id') id: string, @Body() dto: CreateInvestigationDto, @CurrentUser() user: any) {
    return this.ncrsService.addInvestigation(id, dto, user.id);
  }

  @Post(':id/verification')
  @ApiOperation({ summary: 'Add verification to an NCR' })
  @ApiResponse({ status: 201, description: 'Verification added' })
  addVerification(@Param('id') id: string, @Body() dto: CreateVerificationDto, @CurrentUser() user: any) {
    return this.ncrsService.addVerification(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an NCR' })
  @ApiResponse({ status: 200, description: 'NCR deleted' })
  remove(@Param('id') id: string) {
    return this.ncrsService.remove(id);
  }
}
