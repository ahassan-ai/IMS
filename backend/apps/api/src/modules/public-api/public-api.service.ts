import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { ApiKey } from './entities/api-key.entity';
import { CreateApiKeyDto, UpdateApiKeyDto } from './dto/public-api.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class PublicApiService {
  constructor(
    @InjectRepository(ApiKey)
    private apiKeyRepository: Repository<ApiKey>,
    private auditTrailService: AuditTrailService,
  ) {}

  private generateApiKey(): string {
    return `ims_${crypto.randomBytes(32).toString('hex')}`;
  }

  async createApiKey(dto: CreateApiKeyDto, userId?: string): Promise<ApiKey> {
    const apiKey = this.apiKeyRepository.create({
      key: this.generateApiKey(),
      name: dto.name,
      description: dto.description,
      rateLimitPerMinute: dto.rateLimitPerMinute ?? 100,
      allowedIpAddresses: dto.allowedIpAddresses,
      allowedEndpoints: dto.allowedEndpoints,
      createdById: userId,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    });
    const saved = await this.apiKeyRepository.save(apiKey);
    await this.auditTrailService.log({
      entityType: 'api_key',
      entityId: saved.id,
      action: 'api_key.created',
      metadata: { name: saved.name },
      userId,
    });
    return saved;
  }

  async findAllByUser(userId: string): Promise<ApiKey[]> {
    return this.apiKeyRepository.find({
      where: { createdById: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId?: string): Promise<ApiKey> {
    const where: Record<string, unknown> = { id };
    if (userId) where.createdById = userId;
    const key = await this.apiKeyRepository.findOne({ where });
    if (!key) throw new NotFoundException('API key not found');
    return key;
  }

  async update(id: string, dto: UpdateApiKeyDto, userId?: string): Promise<ApiKey> {
    const key = await this.findOne(id, userId);
    const old: Record<string, unknown> = {};
    const changes: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(dto)) {
      if (v !== undefined && (key as any)[k] !== v) {
        old[k] = (key as any)[k];
        changes[k] = v;
      }
    }
    Object.assign(key, dto);
    const saved = await this.apiKeyRepository.save(key);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'api_key',
        entityId: id,
        action: 'api_key.updated',
        metadata: { changes, old },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const key = await this.findOne(id, userId);
    await this.apiKeyRepository.remove(key);
    await this.auditTrailService.log({
      entityType: 'api_key',
      entityId: id,
      action: 'api_key.deleted',
      metadata: { name: key.name },
      userId,
    });
  }

  async getPublicData(entityType: string, params: any): Promise<any> {
    switch (entityType) {
      case 'audits':
        return this.getPublicAudits(params);
      case 'findings':
        return this.getPublicFindings(params);
      case 'ncrs':
        return this.getPublicNcrs(params);
      case 'capa':
        return this.getPublicCapa(params);
      case 'documents':
        return this.getPublicDocuments(params);
      case 'certificates':
        return this.getPublicCertificates(params);
      case 'risks':
        return this.getPublicRisks(params);
      default:
        throw new NotFoundException(`Entity type '${entityType}' not available via public API`);
    }
  }

  private async getPublicAudits(params: any) {
    const { status, siteId, departmentId, fromDate, toDate, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { createdAt: 'DESC' } };
    if (status) query.where.status = status;
    if (siteId) query.where.siteId = siteId;
    if (departmentId) query.where.departmentId = departmentId;
    if (fromDate || toDate) {
      query.where.plannedStartDate = {};
      if (fromDate) query.where.plannedStartDate.gte = new Date(fromDate);
      if (toDate) query.where.plannedStartDate.lte = new Date(toDate);
    }
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('audits', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicFindings(params: any) {
    const { status, severity, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { createdAt: 'DESC' } };
    if (status) query.where.status = status;
    if (severity) query.where.severity = severity;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('findings', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicNcrs(params: any) {
    const { status, severity, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { createdAt: 'DESC' } };
    if (status) query.where.status = status;
    if (severity) query.where.severity = severity;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('ncrs', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicCapa(params: any) {
    const { status, priority, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { createdAt: 'DESC' } };
    if (status) query.where.status = status;
    if (priority) query.where.priority = priority;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('capa_records', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicDocuments(params: any) {
    const { status, departmentId, documentType, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { updatedAt: 'DESC' } };
    if (status) query.where.status = status;
    if (departmentId) query.where.departmentId = departmentId;
    if (documentType) query.where.documentType = documentType;
    query.where.isPublished = true;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('documents', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicCertificates(params: any) {
    const { status, type, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { expiryDate: 'ASC' } };
    if (status) query.where.status = status;
    if (type) query.where.type = type;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('organization_certificates', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  private async getPublicRisks(params: any) {
    const { status, level, category, page = 1, limit = 10 } = params;
    const query: any = { where: {}, take: Math.min(limit, 100), skip: (page - 1) * limit, order: { createdAt: 'DESC' } };
    if (status) query.where.status = status;
    if (level) query.where.level = level;
    if (category) query.where.category = category;
    const [data, total] = await this.apiKeyRepository.manager.findAndCount('risks', query);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}
