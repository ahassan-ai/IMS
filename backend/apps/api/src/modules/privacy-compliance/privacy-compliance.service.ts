import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Like } from 'typeorm';
import { DataProcessingRecord } from './entities/data-processing-record.entity';
import { ConsentRecord } from './entities/consent-record.entity';
import { DataSubjectRequest } from './entities/data-subject-request.entity';
import { PrivacyImpactAssessment } from './entities/privacy-impact-assessment.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class PrivacyComplianceService {
  private readonly logger = new Logger(PrivacyComplianceService.name);

  constructor(
    @InjectRepository(DataProcessingRecord)
    private dprRepository: Repository<DataProcessingRecord>,
    @InjectRepository(ConsentRecord)
    private consentRepository: Repository<ConsentRecord>,
    @InjectRepository(DataSubjectRequest)
    private dsrRepository: Repository<DataSubjectRequest>,
    @InjectRepository(PrivacyImpactAssessment)
    private piaRepository: Repository<PrivacyImpactAssessment>,
    private auditTrailService: AuditTrailService,
  ) {}

  async createDPR(dto: any, userId?: string): Promise<DataProcessingRecord> {
    const created = this.dprRepository.create(dto) as unknown as DataProcessingRecord;
    const saved = await this.dprRepository.save(created);
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: saved.id,
      action: 'dpr.created',
      metadata: { recordNumber: saved.recordNumber, processName: saved.processName },
      userId,
    });
    return saved;
  }

  async updateDPR(id: string, dto: any, userId?: string): Promise<DataProcessingRecord> {
    const record = await this.dprRepository.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Data Processing Record ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (record as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(record, dto);
    const saved = await this.dprRepository.save(record);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'privacy_compliance',
        entityId: id,
        action: 'dpr.updated',
        changes,
        metadata: { recordNumber: saved.recordNumber },
        userId,
      });
    }
    return saved;
  }

  async findDPR(filter: any): Promise<PaginatedResult<DataProcessingRecord>> {
    const { page = 1, limit = 20 } = filter;
    const where: FindOptionsWhere<DataProcessingRecord> = {};
    if (filter.departmentId) where.departmentId = filter.departmentId;
    if (filter.legalBasis) where.legalBasis = filter.legalBasis;
    if (filter.isActive !== undefined) where.isActive = filter.isActive;
    if (filter.search) {
      const [data, total] = await this.dprRepository.findAndCount({
        where: [
          { processName: Like(`%${filter.search}%`) },
          { purpose: Like(`%${filter.search}%`) },
          { recordNumber: Like(`%${filter.search}%`) },
        ],
        relations: {
    department: true,
    dataProtectionOfficer: true,
    createdBy: true
},
        order: { createdAt: 'DESC' },
      });
      return PaginatedResult.from(data, total, page, limit);
    }
    const [data, total] = await this.dprRepository.findAndCount({
      where,
      relations: {
    department: true,
    dataProtectionOfficer: true,
    createdBy: true
},
      order: { createdAt: 'DESC' },
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findDPROne(id: string): Promise<DataProcessingRecord> {
    const record = await this.dprRepository.findOne({ where: { id }, relations: {
    department: true,
    dataProtectionOfficer: true,
    createdBy: true
} });
    if (!record) throw new NotFoundException(`Data Processing Record ${id} not found`);
    return record;
  }

  async removeDPR(id: string, userId?: string): Promise<void> {
    const record = await this.findDPROne(id);
    await this.dprRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: id,
      action: 'dpr.deleted',
      metadata: { recordNumber: record.recordNumber, processName: record.processName },
      userId,
    });
  }

  async createConsent(dto: any, userId?: string): Promise<ConsentRecord> {
    const record = this.consentRepository.create({
      ...dto,
      grantedAt: dto.isGranted ? new Date() : null,
    }) as unknown as ConsentRecord;
    const saved = await this.consentRepository.save(record);
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: saved.id,
      action: 'consent.created',
      metadata: { dataSubjectEmail: saved.dataSubjectEmail, consentType: saved.consentType },
      userId,
    });
    return saved;
  }

  async revokeConsent(id: string, userId?: string): Promise<ConsentRecord> {
    const record = await this.consentRepository.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Consent record ${id} not found`);
    record.isGranted = false;
    record.isActive = false;
    record.revokedAt = new Date();
    const saved = await this.consentRepository.save(record);
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: id,
      action: 'consent.revoked',
      metadata: { dataSubjectEmail: saved.dataSubjectEmail, consentType: saved.consentType },
      userId,
    });
    return saved;
  }

  async findConsents(filter: any): Promise<PaginatedResult<ConsentRecord>> {
    const { page = 1, limit = 20 } = filter;
    const where: FindOptionsWhere<ConsentRecord> = {};
    if (filter.dataSubjectEmail) where.dataSubjectEmail = filter.dataSubjectEmail;
    if (filter.dataSubjectId) where.dataSubjectId = filter.dataSubjectId;
    if (filter.consentType) where.consentType = filter.consentType;
    if (filter.isActive !== undefined) where.isActive = filter.isActive;
    if (filter.isGranted !== undefined) where.isGranted = filter.isGranted;
    const [data, total] = await this.consentRepository.findAndCount({ where, order: { createdAt: 'DESC' } });
    return PaginatedResult.from(data, total, page, limit);
  }

  async createDSR(dto: any, userId?: string): Promise<DataSubjectRequest> {
    const created = this.dsrRepository.create(dto) as unknown as DataSubjectRequest;
    const saved = await this.dsrRepository.save(created);
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: saved.id,
      action: 'dsr.created',
      metadata: { requestNumber: saved.requestNumber, requestType: saved.requestType, dataSubjectEmail: saved.dataSubjectEmail },
      userId,
    });
    return saved;
  }

  async updateDSR(id: string, dto: any, userId?: string): Promise<DataSubjectRequest> {
    const record = await this.dsrRepository.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Data Subject Request ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (record as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(record, dto);
    if (dto.status === 'completed') record.completedAt = new Date();
    const saved = await this.dsrRepository.save(record);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'privacy_compliance',
        entityId: id,
        action: 'dsr.updated',
        changes,
        metadata: { requestNumber: saved.requestNumber },
        userId,
      });
    }
    return saved;
  }

  async findDSRs(filter: any): Promise<PaginatedResult<DataSubjectRequest>> {
    const { page = 1, limit = 20 } = filter;
    const where: FindOptionsWhere<DataSubjectRequest> = {};
    if (filter.status) where.status = filter.status;
    if (filter.requestType) where.requestType = filter.requestType;
    if (filter.dataSubjectEmail) where.dataSubjectEmail = filter.dataSubjectEmail;
    const [data, total] = await this.dsrRepository.findAndCount({
      where,
      relations: {
    assignedTo: true,
    createdBy: true
},
      order: { createdAt: 'DESC' },
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findDSROne(id: string): Promise<DataSubjectRequest> {
    const record = await this.dsrRepository.findOne({ where: { id }, relations: {
    assignedTo: true,
    createdBy: true
} });
    if (!record) throw new NotFoundException(`Data Subject Request ${id} not found`);
    return record;
  }

  async createPIA(dto: any, userId?: string): Promise<PrivacyImpactAssessment> {
    const created = this.piaRepository.create(dto) as unknown as PrivacyImpactAssessment;
    const saved = await this.piaRepository.save(created);
    await this.auditTrailService.log({
      entityType: 'privacy_compliance',
      entityId: saved.id,
      action: 'pia.created',
      metadata: { assessmentNumber: saved.assessmentNumber, projectName: saved.projectName },
      userId,
    });
    return saved;
  }

  async updatePIA(id: string, dto: any, userId?: string): Promise<PrivacyImpactAssessment> {
    const record = await this.piaRepository.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Privacy Impact Assessment ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (record as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(record, dto);
    if (dto.status === 'approved' || dto.status === 'rejected') {
      record.reviewedAt = new Date();
    }
    const saved = await this.piaRepository.save(record);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'privacy_compliance',
        entityId: id,
        action: 'pia.updated',
        changes,
        metadata: { assessmentNumber: saved.assessmentNumber },
        userId,
      });
    }
    return saved;
  }

  async findPIAs(filter: any): Promise<PaginatedResult<PrivacyImpactAssessment>> {
    const { page = 1, limit = 20 } = filter;
    const where: FindOptionsWhere<PrivacyImpactAssessment> = {};
    if (filter.status) where.status = filter.status;
    if (filter.riskLevel) where.riskLevel = filter.riskLevel;
    if (filter.projectName) where.projectName = Like(`%${filter.projectName}%`);
    if (filter.createdById) where.createdById = filter.createdById;
    const [data, total] = await this.piaRepository.findAndCount({
      where,
      relations: {
    reviewedBy: true,
    createdBy: true
},
      order: { createdAt: 'DESC' },
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findPIAOne(id: string): Promise<PrivacyImpactAssessment> {
    const record = await this.piaRepository.findOne({ where: { id }, relations: {
    reviewedBy: true,
    createdBy: true
} });
    if (!record) throw new NotFoundException(`Privacy Impact Assessment ${id} not found`);
    return record;
  }

  async getComplianceSummary(): Promise<any> {
    const [dprCount, activeDPRCount, consentCount, grantedConsentCount, dsrCount, openDSRCount, piaCount, approvedPIACount] = await Promise.all([
      this.dprRepository.count(),
      this.dprRepository.count({ where: { isActive: true } }),
      this.consentRepository.count(),
      this.consentRepository.count({ where: { isGranted: true } }),
      this.dsrRepository.count(),
      this.dsrRepository.count({ where: { status: 'open' } }),
      this.piaRepository.count(),
      this.piaRepository.count({ where: { status: 'approved' } }),
    ]);

    return {
      dataProcessingRecords: { total: dprCount, active: activeDPRCount },
      consents: { total: consentCount, granted: grantedConsentCount },
      dataSubjectRequests: { total: dsrCount, open: openDSRCount },
      privacyImpactAssessments: { total: piaCount, approved: approvedPIACount },
      complianceScore: dprCount > 0 ? Math.round((activeDPRCount / dprCount) * 100) : 0,
    };
  }
}
