import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RootCauseAnalysis } from './entities/root-cause-analysis.entity';
import { CreateRootCauseAnalysisDto } from './dto/create-root-cause-analysis.dto';
import { UpdateRootCauseAnalysisDto } from './dto/update-root-cause-analysis.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class RootCauseAnalysisService {
  constructor(
    @InjectRepository(RootCauseAnalysis)
    private readonly repo: Repository<RootCauseAnalysis>,
    private readonly auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateRootCauseAnalysisDto, userId?: string): Promise<RootCauseAnalysis> {
    const analysis = this.repo.create({ ...dto, createdById: userId });
    const saved = await this.repo.save(analysis);

    await this.auditTrailService.log({
      entityType: 'root_cause_analysis',
      entityId: saved.id,
      action: 'root_cause_analysis.created',
      metadata: { sourceType: dto.sourceType, sourceId: dto.sourceId, method: dto.method },
      userId,
    });

    return saved;
  }

  async findAll(sourceType?: string, sourceId?: string): Promise<RootCauseAnalysis[]> {
    const where: Record<string, unknown> = {};
    if (sourceType) where.sourceType = sourceType;
    if (sourceId) where.sourceId = sourceId;
    return this.repo.find({ where, relations: {
    createdBy: true
}, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<RootCauseAnalysis> {
    const analysis = await this.repo.findOne({ where: { id }, relations: {
    createdBy: true
} });
    if (!analysis) throw new NotFoundException('Root cause analysis not found');
    return analysis;
  }

  async update(id: string, dto: UpdateRootCauseAnalysisDto, userId?: string): Promise<RootCauseAnalysis> {
    const analysis = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (analysis as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(analysis, dto);
    const saved = await this.repo.save(analysis);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'root_cause_analysis',
        entityId: id,
        action: 'root_cause_analysis.updated',
        changes,
        metadata: { sourceType: saved.sourceType, sourceId: saved.sourceId },
        userId,
      });
    }

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const analysis = await this.findOne(id);
    await this.repo.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'root_cause_analysis',
      entityId: id,
      action: 'root_cause_analysis.deleted',
      metadata: { sourceType: analysis.sourceType, sourceId: analysis.sourceId },
      userId,
    });
  }
}
