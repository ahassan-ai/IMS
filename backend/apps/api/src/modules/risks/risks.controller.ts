import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RisksService } from './risks.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import {
  CreateRiskDto,
  UpdateRiskDto,
  CreateOpportunityDto,
  CreateComplianceObligationDto,
  EscalateRiskDto,
  LinkFindingDto,
} from './dto/risk.dto';

@ApiTags('Risks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('risks')
export class RisksController {
  constructor(private risksService: RisksService) {}

  @Post()
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Create a new risk' })
  @ApiResponse({ status: 201, description: 'Risk created' })
  createRisk(@Body() dto: CreateRiskDto, @CurrentUser('id') userId: string) {
    return this.risksService.createRisk(dto, userId);
  }

  @Get()
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get all risks' })
  @ApiResponse({ status: 200, description: 'Risks retrieved' })
  findAllRisks(@Query() paginationDto: PaginationDto) {
    return this.risksService.findAllRisks(paginationDto);
  }

  @Get('register')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get risk register' })
  @ApiResponse({ status: 200, description: 'Risk register retrieved' })
  getRiskRegister() {
    return this.risksService.getRiskRegister();
  }

  @Get('compliance-obligations')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get all compliance obligations' })
  @ApiResponse({ status: 200, description: 'Compliance obligations retrieved' })
  findAllComplianceObligations() {
    return this.risksService.findAllComplianceObligations();
  }

  @Get(':id')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get risk by ID' })
  @ApiResponse({ status: 200, description: 'Risk found' })
  @ApiResponse({ status: 404, description: 'Risk not found' })
  findOneRisk(@Param('id') id: string) {
    return this.risksService.findOneRisk(id);
  }

  @Patch(':id')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Update a risk' })
  @ApiResponse({ status: 200, description: 'Risk updated' })
  updateRisk(@Param('id') id: string, @Body() dto: UpdateRiskDto, @CurrentUser('id') userId: string) {
    return this.risksService.updateRisk(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Duplicate a risk' })
  @ApiResponse({ status: 201, description: 'Risk duplicated' })
  duplicateRisk(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) {
    return this.risksService.duplicateRisk(id, dto.name, userId);
  }

  @Delete(':id')
  @Permissions('risk', 'delete')
  @ApiOperation({ summary: 'Delete a risk' })
  @ApiResponse({ status: 200, description: 'Risk deleted' })
  removeRisk(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.risksService.removeRisk(id, userId);
  }

  @Post(':id/escalate')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Escalate a risk' })
  @ApiResponse({ status: 200, description: 'Risk escalated' })
  escalateRisk(@Param('id') id: string, @Body() dto: EscalateRiskDto, @CurrentUser('id') userId: string) {
    return this.risksService.escalateRisk(id, dto, userId);
  }

  @Post(':id/link-finding')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Link a finding to a risk' })
  @ApiResponse({ status: 200, description: 'Finding linked to risk' })
  linkFinding(@Param('id') id: string, @Body() dto: LinkFindingDto, @CurrentUser('id') userId: string) {
    return this.risksService.linkFinding(id, dto, userId);
  }

  @Post('opportunities')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Create an opportunity' })
  @ApiResponse({ status: 201, description: 'Opportunity created' })
  createOpportunity(@Body() dto: CreateOpportunityDto, @CurrentUser('id') userId: string) {
    return this.risksService.createOpportunity(dto, userId);
  }

  @Get('opportunities')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get all opportunities' })
  @ApiResponse({ status: 200, description: 'Opportunities retrieved' })
  findAllOpportunities() {
    return this.risksService.findAllOpportunities();
  }

  @Get('opportunities/:id')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get opportunity by ID' })
  @ApiResponse({ status: 200, description: 'Opportunity found' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  findOneOpportunity(@Param('id') id: string) {
    return this.risksService.findOneOpportunity(id);
  }

  @Post('compliance-obligations')
  @Permissions('risk', 'write')
  @ApiOperation({ summary: 'Create a compliance obligation' })
  @ApiResponse({ status: 201, description: 'Compliance obligation created' })
  createComplianceObligation(@Body() dto: CreateComplianceObligationDto, @CurrentUser('id') userId: string) {
    return this.risksService.createComplianceObligation(dto, userId);
  }

  @Get('compliance-obligations/:id')
  @Permissions('risk', 'read')
  @ApiOperation({ summary: 'Get compliance obligation by ID' })
  @ApiResponse({ status: 200, description: 'Compliance obligation found' })
  @ApiResponse({ status: 404, description: 'Compliance obligation not found' })
  findOneComplianceObligation(@Param('id') id: string) {
    return this.risksService.findOneComplianceObligation(id);
  }
}
