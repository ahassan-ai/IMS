import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ManagementReview } from './entities/management-review.entity';
import { ReviewInput } from './entities/review-input.entity';
import { ReviewOutput } from './entities/review-output.entity';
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
  ) {}

  private async generateReviewNumber(): Promise<string> {
    const lastReview = await this.reviewRepository
      .createQueryBuilder('r')
      .select('r.reviewNumber', 'reviewNumber')
      .orderBy('r.reviewNumber', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastReview?.reviewNumber) {
      const parts = lastReview.reviewNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `MR-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateManagementReviewDto): Promise<ManagementReview> {
    const review = this.reviewRepository.create({
      ...dto,
      reviewNumber: await this.generateReviewNumber(),
      date: new Date(dto.date),
      nextReviewDate: dto.nextReviewDate ? new Date(dto.nextReviewDate) : null,
    });
    return this.reviewRepository.save(review);
  }

  async findAll(): Promise<ManagementReview[]> {
    return this.reviewRepository.find({
      relations: ['conductedBy'],
      order: { date: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ManagementReview> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['conductedBy', 'inputs', 'outputs', 'outputs.responsiblePerson'],
    });
    if (!review) throw new NotFoundException(`Management review ${id} not found`);
    return review;
  }

  async update(id: string, dto: UpdateManagementReviewDto): Promise<ManagementReview> {
    const review = await this.findOne(id);
    Object.assign(review, dto);
    if (dto.date) review.date = new Date(dto.date);
    if (dto.nextReviewDate) review.nextReviewDate = new Date(dto.nextReviewDate);
    return this.reviewRepository.save(review);
  }

  async remove(id: string): Promise<void> {
    const review = await this.findOne(id);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(ReviewOutput, { reviewId: id });
      await queryRunner.manager.delete(ReviewInput, { reviewId: id });
      await queryRunner.manager.remove(review);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async addInput(reviewId: string, dto: AddReviewInputDto): Promise<ReviewInput> {
    await this.findOne(reviewId);
    const input = this.inputRepository.create({ reviewId, ...dto });
    return this.inputRepository.save(input);
  }

  async addOutput(reviewId: string, dto: AddReviewOutputDto): Promise<ReviewOutput> {
    await this.findOne(reviewId);
    const output = this.outputRepository.create({
      reviewId,
      ...dto,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
    });
    return this.outputRepository.save(output);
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
      .map((n: any) => `NCR: ${n.description?.substring(0, 100)} (${n.status}, Risk: ${n.riskLevel})`)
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
      .map((f: any) => `Finding: ${f.description?.substring(0, 100)} (${f.status}, Severity: ${f.severity})`)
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
        description: `CAPA records this period: ${capas.map((c: any) => c.title).join(', ')}`,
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
        description: `Risks identified: ${risks.map((r: any) => `${r.title} (${r.riskLevel})`).join(', ')}`,
        sourceType: 'risk',
        dataSummary: JSON.stringify(risks),
      });
      inputs.push(await this.inputRepository.save(inp));
    }

    const departments = await this.inputRepository.manager.query(
      `SELECT id, name FROM departments WHERE "isActive" = true`,
    );
    for (const dept of departments) {
      const deptFindings = findings.filter((f: any) => f.departmentId === dept.id);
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
