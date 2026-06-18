import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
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
  create(@Body() dto: CreateNcrDto) {
    return this.ncrsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all NCRs' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.ncrsService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get NCR by ID' })
  findOne(@Param('id') id: string) {
    return this.ncrsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an NCR' })
  update(@Param('id') id: string, @Body() dto: UpdateNcrDto) {
    return this.ncrsService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Transition NCR status (open→investigation→corrective_action→verification→closure)' })
  updateStatus(@Param('id') id: string, @Body('status') status: string, @CurrentUser() user: any) {
    return this.ncrsService.updateStatus(id, status, user.id);
  }

  @Post(':id/investigation')
  @ApiOperation({ summary: 'Add investigation to an NCR' })
  addInvestigation(@Param('id') id: string, @Body() dto: CreateInvestigationDto, @CurrentUser() user: any) {
    return this.ncrsService.addInvestigation(id, dto, user.id);
  }

  @Post(':id/verification')
  @ApiOperation({ summary: 'Add verification to an NCR' })
  addVerification(@Param('id') id: string, @Body() dto: CreateVerificationDto, @CurrentUser() user: any) {
    return this.ncrsService.addVerification(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an NCR' })
  remove(@Param('id') id: string) {
    return this.ncrsService.remove(id);
  }
}
