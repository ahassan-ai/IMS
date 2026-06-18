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
@Controller('risks')
export class RisksController {
  constructor(private risksService: RisksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new risk' })
  @ApiResponse({ status: 201, description: 'Risk created' })
  createRisk(@Body() dto: CreateRiskDto) {
    return this.risksService.createRisk(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all risks' })
  @ApiResponse({ status: 200, description: 'Risks retrieved' })
  findAllRisks(@Query() paginationDto: PaginationDto) {
    return this.risksService.findAllRisks(paginationDto);
  }

  @Get('register')
  @ApiOperation({ summary: 'Get risk register' })
  @ApiResponse({ status: 200, description: 'Risk register retrieved' })
  getRiskRegister() {
    return this.risksService.getRiskRegister();
  }

  @Get('compliance-obligations')
  @ApiOperation({ summary: 'Get all compliance obligations' })
  @ApiResponse({ status: 200, description: 'Compliance obligations retrieved' })
  findAllComplianceObligations() {
    return this.risksService.findAllComplianceObligations();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get risk by ID' })
  @ApiResponse({ status: 200, description: 'Risk found' })
  @ApiResponse({ status: 404, description: 'Risk not found' })
  findOneRisk(@Param('id') id: string) {
    return this.risksService.findOneRisk(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a risk' })
  @ApiResponse({ status: 200, description: 'Risk updated' })
  updateRisk(@Param('id') id: string, @Body() dto: UpdateRiskDto) {
    return this.risksService.updateRisk(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a risk' })
  @ApiResponse({ status: 200, description: 'Risk deleted' })
  removeRisk(@Param('id') id: string) {
    return this.risksService.removeRisk(id);
  }

  @Post(':id/escalate')
  @ApiOperation({ summary: 'Escalate a risk' })
  @ApiResponse({ status: 200, description: 'Risk escalated' })
  escalateRisk(@Param('id') id: string, @Body() dto: EscalateRiskDto) {
    return this.risksService.escalateRisk(id, dto);
  }

  @Post(':id/link-finding')
  @ApiOperation({ summary: 'Link a finding to a risk' })
  @ApiResponse({ status: 200, description: 'Finding linked to risk' })
  linkFinding(@Param('id') id: string, @Body() dto: LinkFindingDto) {
    return this.risksService.linkFinding(id, dto);
  }

  @Post('opportunities')
  @ApiOperation({ summary: 'Create an opportunity' })
  @ApiResponse({ status: 201, description: 'Opportunity created' })
  createOpportunity(@Body() dto: CreateOpportunityDto) {
    return this.risksService.createOpportunity(dto);
  }

  @Get('opportunities')
  @ApiOperation({ summary: 'Get all opportunities' })
  @ApiResponse({ status: 200, description: 'Opportunities retrieved' })
  findAllOpportunities() {
    return this.risksService.findAllOpportunities();
  }

  @Get('opportunities/:id')
  @ApiOperation({ summary: 'Get opportunity by ID' })
  @ApiResponse({ status: 200, description: 'Opportunity found' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  findOneOpportunity(@Param('id') id: string) {
    return this.risksService.findOneOpportunity(id);
  }

  @Post('compliance-obligations')
  @ApiOperation({ summary: 'Create a compliance obligation' })
  @ApiResponse({ status: 201, description: 'Compliance obligation created' })
  createComplianceObligation(@Body() dto: CreateComplianceObligationDto) {
    return this.risksService.createComplianceObligation(dto);
  }

  @Get('compliance-obligations/:id')
  @ApiOperation({ summary: 'Get compliance obligation by ID' })
  @ApiResponse({ status: 200, description: 'Compliance obligation found' })
  @ApiResponse({ status: 404, description: 'Compliance obligation not found' })
  findOneComplianceObligation(@Param('id') id: string) {
    return this.risksService.findOneComplianceObligation(id);
  }
}
