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
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  createRisk(@Body() dto: CreateRiskDto) {
    return this.risksService.createRisk(dto);
  }

  @Get()
  findAllRisks(@Query() paginationDto: PaginationDto) {
    return this.risksService.findAllRisks(paginationDto);
  }

  @Get('register')
  getRiskRegister() {
    return this.risksService.getRiskRegister();
  }

  @Get('compliance-obligations')
  findAllComplianceObligations() {
    return this.risksService.findAllComplianceObligations();
  }

  @Get(':id')
  findOneRisk(@Param('id') id: string) {
    return this.risksService.findOneRisk(id);
  }

  @Patch(':id')
  updateRisk(@Param('id') id: string, @Body() dto: UpdateRiskDto) {
    return this.risksService.updateRisk(id, dto);
  }

  @Delete(':id')
  removeRisk(@Param('id') id: string) {
    return this.risksService.removeRisk(id);
  }

  @Post(':id/escalate')
  escalateRisk(@Param('id') id: string, @Body() dto: EscalateRiskDto) {
    return this.risksService.escalateRisk(id, dto);
  }

  @Post(':id/link-finding')
  linkFinding(@Param('id') id: string, @Body() dto: LinkFindingDto) {
    return this.risksService.linkFinding(id, dto);
  }

  @Post('opportunities')
  createOpportunity(@Body() dto: CreateOpportunityDto) {
    return this.risksService.createOpportunity(dto);
  }

  @Get('opportunities')
  findAllOpportunities() {
    return this.risksService.findAllOpportunities();
  }

  @Get('opportunities/:id')
  findOneOpportunity(@Param('id') id: string) {
    return this.risksService.findOneOpportunity(id);
  }

  @Post('compliance-obligations')
  createComplianceObligation(@Body() dto: CreateComplianceObligationDto) {
    return this.risksService.createComplianceObligation(dto);
  }

  @Get('compliance-obligations/:id')
  findOneComplianceObligation(@Param('id') id: string) {
    return this.risksService.findOneComplianceObligation(id);
  }
}
