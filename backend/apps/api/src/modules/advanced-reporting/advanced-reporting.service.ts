import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportDefinition } from './entities/report-definition.entity';
import { ReportExecution } from './entities/report-execution.entity';
import { CreateReportDefinitionDto, UpdateReportDefinitionDto } from './dto/report.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const ENTITY_TYPES = ['audits', 'findings', 'ncrs', 'capa_records', 'risks', 'documents', 'opportunities', 'compliance_obligations'];

const ENTITY_FIELD_MAP: Record<string, { table: string; fields: Record<string, string> }> = {
  audits: { table: 'audits', fields: { auditNumber: 'auditNumber', title: 'title', auditType: 'auditType', status: 'status', scope: 'scope', objectives: 'objectives', startDate: 'startDate', endDate: 'endDate', riskLevel: 'riskLevel', createdAt: 'createdAt', updatedAt: 'updatedAt' } },
  findings: { table: 'findings', fields: { findingNumber: 'findingNumber', description: 'description', evidence: 'evidence', severity: 'severity', status: 'status', dueDate: 'dueDate', createdAt: 'createdAt' } },
  ncrs: { table: 'ncrs', fields: { ncrNumber: 'ncrNumber', description: 'description', riskLevel: 'riskLevel', status: 'status', rootCause: 'rootCause', dueDate: 'dueDate', openedDate: 'openedDate', closedDate: 'closedDate', createdAt: 'createdAt' } },
  capa_records: { table: 'capa_records', fields: { capaNumber: 'capaNumber', title: 'title', type: 'type', description: 'description', rootCauseDescription: 'rootCauseDescription', actionPlan: 'actionPlan', status: 'status', dueDate: 'dueDate', effectivenessRating: 'effectivenessRating', createdAt: 'createdAt' } },
  risks: { table: 'risks', fields: { riskNumber: 'riskNumber', title: 'title', description: 'description', riskCategory: 'riskCategory', likelihood: 'likelihood', impact: 'impact', riskLevel: 'riskLevel', treatmentStrategy: 'treatmentStrategy', status: 'status', createdAt: 'createdAt' } },
  documents: { table: 'documents', fields: { documentNumber: 'documentNumber', code: 'code', title: 'title', type: 'type', status: 'status', currentVersion: 'currentVersion', issueDate: 'issueDate', format: 'format', language: 'language', createdAt: 'createdAt' } },
  opportunities: { table: 'opportunities', fields: { opportunityNumber: 'opportunityNumber', title: 'title', description: 'description', sourceType: 'sourceType', potentialBenefit: 'potentialBenefit', actionPlan: 'actionPlan', status: 'status', createdAt: 'createdAt' } },
  compliance_obligations: { table: 'compliance_obligations', fields: { obligationNumber: 'obligationNumber', title: 'title', description: 'description', regulatoryBody: 'regulatoryBody', complianceStatus: 'complianceStatus', status: 'status', dueDate: 'dueDate', createdAt: 'createdAt' } },
};

@Injectable()
export class AdvancedReportingService {
  constructor(
    @InjectRepository(ReportDefinition)
    private defRepo: Repository<ReportDefinition>,
    @InjectRepository(ReportExecution)
    private executionRepo: Repository<ReportExecution>,
    private auditTrailService: AuditTrailService,
  ) {}

  getEntityTypes() { return ENTITY_TYPES; }

  getEntityFields(entityType: string) {
    const config = ENTITY_FIELD_MAP[entityType];
    if (!config) throw new NotFoundException(`Unknown entity type: ${entityType}`);
    return Object.entries(config.fields).map(([key, label]) => ({ key, label }));
  }

  async createDefinition(dto: CreateReportDefinitionDto, userId: string): Promise<ReportDefinition> {
    const def = this.defRepo.create({ ...dto, createdById: userId });
    const saved = await this.defRepo.save(def) as unknown as ReportDefinition;
    await this.auditTrailService.log({
      entityType: 'report_definition',
      entityId: saved.id,
      action: 'report_definition.created',
      userId,
    });
    return saved;
  }

  async updateDefinition(id: string, dto: UpdateReportDefinitionDto, userId?: string): Promise<ReportDefinition> {
    const def = await this.defRepo.findOne({ where: { id } });
    if (!def) throw new NotFoundException(`Report definition ${id} not found`);
    const prev = { ...def };
    Object.assign(def, dto);
    const saved = await this.defRepo.save(def);
    await this.auditTrailService.log({
      entityType: 'report_definition',
      entityId: id,
      action: 'report_definition.updated',
      userId,
      changes: { before: prev, after: { ...saved } },
    });
    return saved;
  }

  async deleteDefinition(id: string, userId?: string): Promise<void> {
    const def = await this.defRepo.findOne({ where: { id } });
    if (!def) throw new NotFoundException(`Report definition ${id} not found`);
    await this.defRepo.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'report_definition',
      entityId: id,
      action: 'report_definition.deleted',
      userId,
    });
  }

  async getDefinitions(): Promise<ReportDefinition[]> {
    return this.defRepo.find({ order: { updatedAt: 'DESC' }, relations: { createdBy: true } });
  }

  async getDefinition(id: string): Promise<ReportDefinition> {
    const def = await this.defRepo.findOne({ where: { id }, relations: { createdBy: true } });
    if (!def) throw new NotFoundException(`Report definition ${id} not found`);
    return def;
  }

  async getExecutions(reportDefId?: string, limit = 50): Promise<ReportExecution[]> {
    const where: Record<string, unknown> = {};
    if (reportDefId) where.reportDefId = reportDefId;
    return this.executionRepo.find({ where, order: { createdAt: 'DESC' }, take: limit, relations: { reportDef: true } });
  }
}
