import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Risk } from './entities/risk.entity';
import { Opportunity } from './entities/opportunity.entity';
import { ComplianceObligation } from './entities/compliance-obligation.entity';
import { RiskEscalation } from './entities/risk-escalation.entity';
import { RiskFindingLink } from './entities/risk-finding-link.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateRiskDto,
  UpdateRiskDto,
  CreateOpportunityDto,
  CreateComplianceObligationDto,
  EscalateRiskDto,
  LinkFindingDto,
  calculateRiskLevel,
} from './dto/risk.dto';

@Injectable()
export class RisksService {
  constructor(
    @InjectRepository(Risk)
    private riskRepository: Repository<Risk>,
    @InjectRepository(Opportunity)
    private opportunityRepository: Repository<Opportunity>,
    @InjectRepository(ComplianceObligation)
    private complianceRepository: Repository<ComplianceObligation>,
    @InjectRepository(RiskEscalation)
    private escalationRepository: Repository<RiskEscalation>,
    @InjectRepository(RiskFindingLink)
    private linkRepository: Repository<RiskFindingLink>,
  ) {}

  private async generateRiskNumber(): Promise<string> {
    const lastRisk = await this.riskRepository
      .createQueryBuilder('r')
      .select('r.riskNumber', 'riskNumber')
      .orderBy('r.riskNumber', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastRisk?.riskNumber) {
      const parts = lastRisk.riskNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `RSK-${String(nextSeq).padStart(5, '0')}`;
  }

  private async generateOpportunityNumber(): Promise<string> {
    const lastOpp = await this.opportunityRepository
      .createQueryBuilder('o')
      .select('o.opportunityNumber', 'opportunityNumber')
      .orderBy('o.opportunityNumber', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastOpp?.opportunityNumber) {
      const parts = lastOpp.opportunityNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `OPP-${String(nextSeq).padStart(5, '0')}`;
  }

  private async generateObligationNumber(): Promise<string> {
    const lastObl = await this.complianceRepository
      .createQueryBuilder('c')
      .select('c.obligationNumber', 'obligationNumber')
      .orderBy('c.obligationNumber', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastObl?.obligationNumber) {
      const parts = lastObl.obligationNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `OBL-${String(nextSeq).padStart(5, '0')}`;
  }

  async createRisk(dto: CreateRiskDto): Promise<Risk> {
    const riskLevel = calculateRiskLevel(dto.likelihood, dto.impact);
    let residualRiskLevel: string | undefined;
    if (dto.residualLikelihood && dto.residualImpact) {
      residualRiskLevel = calculateRiskLevel(dto.residualLikelihood, dto.residualImpact);
    }
    const risk = this.riskRepository.create({
      ...dto,
      riskNumber: await this.generateRiskNumber(),
      riskLevel,
      residualRiskLevel,
    });
    return this.riskRepository.save(risk);
  }

  async findAllRisks(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.riskRepository.findAndCount({
      relations: ['owner', 'escalations', 'findingLinks', 'findingLinks.finding'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOneRisk(id: string): Promise<Risk> {
    const risk = await this.riskRepository.findOne({
      where: { id },
      relations: ['owner', 'escalations', 'escalations.escalatedBy', 'escalations.escalatedTo', 'findingLinks', 'findingLinks.finding'],
    });
    if (!risk) throw new NotFoundException(`Risk ${id} not found`);
    return risk;
  }

  async updateRisk(id: string, dto: UpdateRiskDto): Promise<Risk> {
    const risk = await this.findOneRisk(id);
    Object.assign(risk, dto);
    if (dto.likelihood && dto.impact) {
      risk.riskLevel = calculateRiskLevel(dto.likelihood, dto.impact);
    } else if (dto.likelihood) {
      risk.riskLevel = calculateRiskLevel(dto.likelihood, risk.impact);
    } else if (dto.impact) {
      risk.riskLevel = calculateRiskLevel(risk.likelihood, dto.impact);
    }
    if (dto.residualLikelihood && dto.residualImpact) {
      risk.residualRiskLevel = calculateRiskLevel(dto.residualLikelihood, dto.residualImpact);
    }
    return this.riskRepository.save(risk);
  }

  async removeRisk(id: string): Promise<void> {
    const risk = await this.findOneRisk(id);
    await this.riskRepository.remove(risk);
  }

  async getRiskRegister(): Promise<Risk[]> {
    return this.riskRepository.find({
      where: { status: 'open' },
      relations: ['owner'],
      order: { riskLevel: 'DESC', createdAt: 'DESC' },
    });
  }

  async escalateRisk(id: string, dto: EscalateRiskDto): Promise<RiskEscalation> {
    const risk = await this.findOneRisk(id);
    if (risk.riskLevel !== 'high' && risk.riskLevel !== 'critical') {
      throw new BadRequestException('Only high or critical risks can be escalated');
    }
    const escalation = this.escalationRepository.create({
      riskId: id,
      escalatedToId: dto.escalatedToId,
      reason: dto.reason,
      escalatedById: dto.escalatedById,
    });
    return this.escalationRepository.save(escalation);
  }

  async linkFinding(id: string, dto: LinkFindingDto): Promise<RiskFindingLink> {
    await this.findOneRisk(id);
    const link = this.linkRepository.create({
      riskId: id,
      findingId: dto.findingId,
    });
    return this.linkRepository.save(link);
  }

  async createOpportunity(dto: CreateOpportunityDto): Promise<Opportunity> {
    const opp = this.opportunityRepository.create({
      ...dto,
      opportunityNumber: await this.generateOpportunityNumber(),
    });
    return this.opportunityRepository.save(opp);
  }

  async findAllOpportunities(): Promise<Opportunity[]> {
    return this.opportunityRepository.find({
      relations: ['owner'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOneOpportunity(id: string): Promise<Opportunity> {
    const opp = await this.opportunityRepository.findOne({ where: { id }, relations: ['owner'] });
    if (!opp) throw new NotFoundException(`Opportunity ${id} not found`);
    return opp;
  }

  async createComplianceObligation(dto: CreateComplianceObligationDto): Promise<ComplianceObligation> {
    const obligation = this.complianceRepository.create({
      ...dto,
      obligationNumber: await this.generateObligationNumber(),
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    return this.complianceRepository.save(obligation);
  }

  async findAllComplianceObligations(): Promise<ComplianceObligation[]> {
    return this.complianceRepository.find({
      relations: ['clause', 'owner'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOneComplianceObligation(id: string): Promise<ComplianceObligation> {
    const ob = await this.complianceRepository.findOne({
      where: { id },
      relations: ['clause', 'owner'],
    });
    if (!ob) throw new NotFoundException(`Compliance obligation ${id} not found`);
    return ob;
  }
}
