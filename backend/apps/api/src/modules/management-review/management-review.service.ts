import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, SelectQueryBuilder } from 'typeorm';
import { ManagementReview } from './entities/management-review.entity';
import { ReviewInput } from './entities/review-input.entity';
import { ReviewOutput } from './entities/review-output.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { Finding } from '../findings/entities/finding.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { Risk } from '../risks/entities/risk.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import {
  CreateManagementReviewDto,
  UpdateManagementReviewDto,
  AddReviewInputDto,
  AddReviewOutputDto,
} from './dto/management-review.dto';

@Injectable()
export class ManagementReviewService {
  constructor(
    @InjectRepository(ManagementReview)
    private reviewRepository: Repository<ManagementReview>,
    @InjectRepository(ReviewInput)
    private inputRepository: Repository<ReviewInput>,
    @InjectRepository(ReviewOutput)
    private outputRepository: Repository<ReviewOutput>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateReviewNumber(): Promise<string> {
    const lastReview = await this.reviewRepository
      .createQueryBuilder('r')
      .select('r.reviewNumber', 'reviewNumber')
      .orderBy('r."reviewNumber"', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastReview?.reviewNumber) {
      const parts = lastReview.reviewNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `MR-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateManagementReviewDto, userId?: string): Promise<ManagementReview> {
    const review = this.reviewRepository.create({
      ...dto,
      reviewNumber: await this.generateReviewNumber(),
      date: new Date(dto.date),
      nextReviewDate: dto.nextReviewDate ? new Date(dto.nextReviewDate) : null,
    });
    const saved = await this.reviewRepository.save(review);

    await this.auditTrailService.log({
      entityType: 'management_review',
      entityId: saved.id,
      action: 'management_review.created',
      metadata: { reviewNumber: saved.reviewNumber, title: saved.title },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search } = paginationDto || {};
    const qb: SelectQueryBuilder<ManagementReview> = this.reviewRepository.createQueryBuilder('review')
      .leftJoinAndSelect('review.conductedBy', 'conductedBy');

    applySearch(qb, search, ['review.title', 'review.reviewNumber']);
    if (sortBy) {
      qb.orderBy(`review.${sortBy}`, sortOrder);
    } else {
      qb.orderBy('review.date', 'DESC');
    }
    qb.skip((page - 1) * limit).take(Math.min(limit, 100));

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<ManagementReview> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: {
    conductedBy: true,
    inputs: true,
    outputs: {
                                            responsiblePerson: true
    }
},
    });
    if (!review) throw new NotFoundException(`Management review ${id} not found`);
    return review;
  }

  async update(id: string, dto: UpdateManagementReviewDto, userId?: string): Promise<ManagementReview> {
    const review = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (review as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(review, dto);
    if (dto.date) review.date = new Date(dto.date);
    if (dto.nextReviewDate) review.nextReviewDate = new Date(dto.nextReviewDate);
    const saved = await this.reviewRepository.save(review);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'management_review',
        entityId: id,
        action: 'management_review.updated',
        changes,
        metadata: { reviewNumber: review.reviewNumber },
        userId,
      });
    }

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const review = await this.findOne(id);
    await this.reviewRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'management_review',
      entityId: id,
      action: 'management_review.deleted',
      metadata: { reviewNumber: review.reviewNumber, title: review.title },
      userId,
    });
  }

  async duplicate(id: string, name?: string): Promise<ManagementReview> {
    return duplicateEntity(this.reviewRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.reviewNumber;
      return clone;
    });
  }

  async addInput(reviewId: string, dto: AddReviewInputDto, userId?: string): Promise<ReviewInput> {
    const review = await this.findOne(reviewId);
    const input = this.inputRepository.create({ reviewId, ...dto });
    const saved = await this.inputRepository.save(input);

    await this.auditTrailService.log({
      entityType: 'management_review',
      entityId: reviewId,
      action: 'management_review.input.added',
      changes: { inputType: dto.inputType, title: dto.title },
      metadata: { reviewNumber: review.reviewNumber },
      userId,
    });

    return saved;
  }

  async addOutput(reviewId: string, dto: AddReviewOutputDto, userId?: string): Promise<ReviewOutput> {
    const review = await this.findOne(reviewId);
    const output = this.outputRepository.create({
      reviewId,
      ...dto,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    const saved = await this.outputRepository.save(output);

    await this.auditTrailService.log({
      entityType: 'management_review',
      entityId: reviewId,
      action: 'management_review.output.added',
      changes: { outputType: dto.outputType, title: dto.title },
      metadata: { reviewNumber: review.reviewNumber },
      userId,
    });

    return saved;
  }

  async generateInputs(reviewId: string): Promise<ReviewInput[]> {
    const review = await this.findOne(reviewId);
    const inputs: ReviewInput[] = [];

    const audits = await this.inputRepository.manager.query(
      `SELECT id, title, status, 'audit' as source_type FROM audits WHERE status = 'completed' AND "createdAt" >= $1`,
      [new Date(new Date().getFullYear(), 0, 1)],
    );
    for (const a of audits) {
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'audit_results',
        title: `Audit: ${a.title}`,
        description: `Status: ${a.status}`,
        sourceType: 'audit',
        sourceId: a.id,
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const ncrs = await this.inputRepository.manager.query(
      `SELECT id, description, status, "riskLevel" FROM ncrs WHERE "createdAt" >= $1 ORDER BY "riskLevel" DESC`,
      [new Date(new Date().getFullYear(), 0, 1)],
    );
    const ncrSummary = ncrs
      .map((n: Ncr) => `NCR: ${n.description?.substring(0, 100)} (${n.status}, Risk: ${n.riskLevel})`)
      .join('\n');
    if (ncrs.length > 0) {
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'ncrs',
        title: `Non-Conformances (${ncrs.length} total)`,
        description: `List of NCRs this period:\n${ncrSummary}`,
        sourceType: 'ncr',
        dataSummary: JSON.stringify(ncrs),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const findings = await this.inputRepository.manager.query(
      `SELECT id, description, severity, status, "departmentId" FROM findings WHERE "createdAt" >= $1 ORDER BY severity DESC`,
      [new Date(new Date().getFullYear(), 0, 1)],
    );
    const findingSummary = findings
      .map((f: Finding) => `Finding: ${f.description?.substring(0, 100)} (${f.status}, Severity: ${f.severity})`)
      .join('\n');
    if (findings.length > 0) {
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'findings',
        title: `Findings (${findings.length} total)`,
        description: `List of findings this period:\n${findingSummary}`,
        sourceType: 'finding',
        dataSummary: JSON.stringify(findings),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const capas = await this.inputRepository.manager.query(
      `SELECT id, title, status FROM capa_records WHERE "createdAt" >= $1`,
      [new Date(new Date().getFullYear(), 0, 1)],
    );
    if (capas.length > 0) {
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'capa',
        title: `CAPAs (${capas.length} total)`,
        description: `CAPA records this period: ${capas.map((c: CapaRecord) => c.title).join(', ')}`,
        sourceType: 'capa',
        dataSummary: JSON.stringify(capas),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const risks = await this.inputRepository.manager.query(
      `SELECT id, title, "riskLevel", status FROM risks WHERE "createdAt" >= $1 ORDER BY "riskLevel" DESC`,
      [new Date(new Date().getFullYear(), 0, 1)],
    );
    if (risks.length > 0) {
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'risk_assessment',
        title: `Risk Assessment (${risks.length} risks)`,
        description: `Risks identified: ${risks.map((r: Risk) => `${r.title} (${r.riskLevel})`).join(', ')}`,
        sourceType: 'risk',
        dataSummary: JSON.stringify(risks),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const departments = await this.inputRepository.manager.query(
      `SELECT id, name FROM departments WHERE "isActive" = true`,
    );
    for (const dept of departments) {
      const deptFindings = findings.filter((f: Finding) => f.departmentId === dept.id);
      const inp = this.inputRepository.create({
        reviewId,
        inputType: 'department_performance',
        title: `Department Performance: ${dept.name}`,
        description: `Department: ${dept.name}, Findings: ${deptFindings.length}`,
        sourceType: 'department',
        sourceId: dept.id,
        dataSummary: JSON.stringify({ department: dept, findings: deptFindings }),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    return inputs;
  }
}
