import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Risk } from './entities/risk.entity';
import { Opportunity } from './entities/opportunity.entity';
import { ComplianceObligation } from './entities/compliance-obligation.entity';
import { RiskEscalation } from './entities/risk-escalation.entity';
import { RiskFindingLink } from './entities/risk-finding-link.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import {
  CreateRiskDto,
  UpdateRiskDto,
  CreateOpportunityDto,
  CreateComplianceObligationDto,
  EscalateRiskDto,
  LinkFindingDto,
  calculateRiskLevel,
} from './dto/risk.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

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
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateRiskNumber(): Promise<string> {
    const lastRisk = await this.riskRepository
      .createQueryBuilder('r')
      .select('r.riskNumber', 'riskNumber')
      .orderBy('r."riskNumber"', 'DESC')
      .setLock('pessimistic_write')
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
      .orderBy('o."opportunityNumber"', 'DESC')
      .setLock('pessimistic_write')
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
      .orderBy('c."obligationNumber"', 'DESC')
      .setLock('pessimistic_write')
      .getRawOne();

    let nextSeq = 1;
    if (lastObl?.obligationNumber) {
      const parts = lastObl.obligationNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `OBL-${String(nextSeq).padStart(5, '0')}`;
  }

  async createRisk(dto: CreateRiskDto, userId?: string): Promise<Risk> {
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
    const saved = await this.riskRepository.save(risk);

    await this.auditTrailService.log({
      entityType: 'risk',
      entityId: saved.id,
      action: 'risk.created',
      metadata: { riskNumber: saved.riskNumber, title: saved.title, riskLevel: saved.riskLevel },
      userId,
    });

    return saved;
  }

  async findAllRisks(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.riskRepository.findAndCount({
      relations: {
    owner: true,
    escalations: true,
    findingLinks: {
                                            finding: true
    }
},
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneRisk(id: string): Promise<Risk> {
    const risk = await this.riskRepository.findOne({
      where: { id },
      relations: {
    owner: true,
    escalations: {
                                            escalatedBy: true,
                                            escalatedTo: true
    },
    findingLinks: {
                                            finding: true
    }
},
    });
    if (!risk) throw new NotFoundException(`Risk ${id} not found`);
    return risk;
  }

  async updateRisk(id: string, dto: UpdateRiskDto, userId?: string): Promise<Risk> {
    const risk = await this.findOneRisk(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (risk as any)[key] !== value) {
        changes[key] = value;
      }
    }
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
    const saved = await this.riskRepository.save(risk);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'risk',
        entityId: id,
        action: 'risk.updated',
        changes,
        metadata: { riskNumber: saved.riskNumber, title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async removeRisk(id: string, userId?: string): Promise<void> {
    const risk = await this.findOneRisk(id);
    await this.riskRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'risk',
      entityId: id,
      action: 'risk.deleted',
      metadata: { riskNumber: risk.riskNumber, title: risk.title },
      userId,
    });
  }

  async getRiskRegister(): Promise<Risk[]> {
    return this.riskRepository.find({
      where: { status: 'open' },
      relations: {
    owner: true
},
      order: { riskLevel: 'DESC', createdAt: 'DESC' },
    });
  }

  async escalateRisk(id: string, dto: EscalateRiskDto, userId?: string): Promise<RiskEscalation> {
    const risk = await this.findOneRisk(id);
    if (risk.riskLevel !== 'high' && risk.riskLevel !== 'critical') {
      throw new BadRequestException('Only high or critical risks can be escalated');
    }
    const escalation = this.escalationRepository.create({
      riskId: id,
      escalatedToId: dto.escalatedToId,
      reason: dto.reason,
      escalatedById: userId || dto.escalatedById,
    });
    const saved = await this.escalationRepository.save(escalation);

    await this.auditTrailService.log({
      entityType: 'risk',
      entityId: id,
      action: 'risk.escalated',
      metadata: { riskNumber: risk.riskNumber, escalatedToId: dto.escalatedToId, reason: dto.reason },
      userId,
    });

    return saved;
  }

  async linkFinding(id: string, dto: LinkFindingDto, userId?: string): Promise<RiskFindingLink> {
    await this.findOneRisk(id);
    const link = this.linkRepository.create({
      riskId: id,
      findingId: dto.findingId,
    });
    const saved = await this.linkRepository.save(link);

    await this.auditTrailService.log({
      entityType: 'risk',
      entityId: id,
      action: 'risk.finding_linked',
      metadata: { findingId: dto.findingId },
      userId,
    });

    return saved;
  }

  async duplicateRisk(id: string, name?: string, userId?: string): Promise<Risk> {
    const result = await duplicateEntity(this.riskRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.riskNumber;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'risk',
      entityId: result.id,
      action: 'risk.duplicated',
      metadata: { sourceRiskId: id, title: result.title },
      userId,
    });

    return result;
  }

  async createOpportunity(dto: CreateOpportunityDto, userId?: string): Promise<Opportunity> {
    const opp = this.opportunityRepository.create({
      ...dto,
      opportunityNumber: await this.generateOpportunityNumber(),
    });
    const saved = await this.opportunityRepository.save(opp);

    await this.auditTrailService.log({
      entityType: 'opportunity',
      entityId: saved.id,
      action: 'opportunity.created',
      metadata: { opportunityNumber: saved.opportunityNumber, title: saved.title },
      userId,
    });

    return saved;
  }

  async findAllOpportunities(): Promise<Opportunity[]> {
    return this.opportunityRepository.find({
      relations: {
    owner: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findOneOpportunity(id: string): Promise<Opportunity> {
    const opp = await this.opportunityRepository.findOne({ where: { id }, relations: {
    owner: true
} });
    if (!opp) throw new NotFoundException(`Opportunity ${id} not found`);
    return opp;
  }

  async createComplianceObligation(dto: CreateComplianceObligationDto, userId?: string): Promise<ComplianceObligation> {
    const obligation = this.complianceRepository.create({
      ...dto,
      obligationNumber: await this.generateObligationNumber(),
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    const saved = await this.complianceRepository.save(obligation);

    await this.auditTrailService.log({
      entityType: 'compliance_obligation',
      entityId: saved.id,
      action: 'compliance_obligation.created',
      metadata: { obligationNumber: saved.obligationNumber, title: saved.title },
      userId,
    });

    return saved;
  }

  async findAllComplianceObligations(): Promise<ComplianceObligation[]> {
    return this.complianceRepository.find({
      relations: {
    clause: true,
    owner: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findOneComplianceObligation(id: string): Promise<ComplianceObligation> {
    const ob = await this.complianceRepository.findOne({
      where: { id },
      relations: {
    clause: true,
    owner: true
},
    });
    if (!ob) throw new NotFoundException(`Compliance obligation ${id} not found`);
    return ob;
  }
}
