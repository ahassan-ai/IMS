import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApprovalMatrix } from './entities/approval-matrix.entity';
import { ApprovalMatrixLevel } from './entities/approval-matrix-level.entity';
import { ApprovalMatrixApprover } from './entities/approval-matrix-approver.entity';
import { ApprovalMatrixRule } from './entities/approval-matrix-rule.entity';
import {
  CreateApprovalMatrixDto, UpdateApprovalMatrixDto,
  CreateApprovalMatrixLevelDto, UpdateApprovalMatrixLevelDto,
  CreateApproverDto, CreateApprovalMatrixRuleDto, UpdateApprovalMatrixRuleDto,
  ResolveApprovalMatrixDto,
} from './dto/approval-matrix.dto';

@Injectable()
export class ApprovalMatrixService {
  constructor(
    @InjectRepository(ApprovalMatrix)
    private matrixRepository: Repository<ApprovalMatrix>,
    @InjectRepository(ApprovalMatrixLevel)
    private levelRepository: Repository<ApprovalMatrixLevel>,
    @InjectRepository(ApprovalMatrixApprover)
    private approverRepository: Repository<ApprovalMatrixApprover>,
    @InjectRepository(ApprovalMatrixRule)
    private ruleRepository: Repository<ApprovalMatrixRule>,
  ) {}

  // Matrices
  async create(dto: CreateApprovalMatrixDto): Promise<ApprovalMatrix> {
    const matrix = this.matrixRepository.create(dto);
    return this.matrixRepository.save(matrix);
  }

  async findAll(filter?: { entityType?: string; status?: string }): Promise<ApprovalMatrix[]> {
    const where: any = {};
    if (filter?.entityType) where.entityType = filter.entityType;
    if (filter?.status) where.status = filter.status;
    return this.matrixRepository.find({
      where,
      relations: ['levels', 'levels.approvers', 'rules'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ApprovalMatrix> {
    const matrix = await this.matrixRepository.findOne({
      where: { id },
      relations: ['levels', 'levels.approvers', 'rules'],
    });
    if (!matrix) throw new NotFoundException(`Approval matrix ${id} not found`);
    return matrix;
  }

  async update(id: string, dto: UpdateApprovalMatrixDto): Promise<ApprovalMatrix> {
    const matrix = await this.findOne(id);
    Object.assign(matrix, dto);
    return this.matrixRepository.save(matrix);
  }

  async remove(id: string): Promise<void> {
    const matrix = await this.findOne(id);
    await this.matrixRepository.remove(matrix);
  }

  async publish(id: string): Promise<ApprovalMatrix> {
    const matrix = await this.findOne(id);
    if (!matrix.levels || matrix.levels.length === 0) {
      throw new BadRequestException('Matrix must have at least one level');
    }
    matrix.status = 'active';
    return this.matrixRepository.save(matrix);
  }

  // Levels
  async createLevel(dto: CreateApprovalMatrixLevelDto): Promise<ApprovalMatrixLevel> {
    await this.findOne(dto.approvalMatrixId);

    if (dto.approvers && dto.approvers.length > 0) {
      const level = this.levelRepository.create({
        approvalMatrixId: dto.approvalMatrixId,
        level: dto.level,
        name: dto.name,
        approvalType: dto.approvalType || 'sequential',
        config: dto.config,
      });
      const saved = await this.levelRepository.save(level);
      for (const approverDto of dto.approvers) {
        await this.approverRepository.save({
          approvalMatrixLevelId: saved.id,
          approverType: approverDto.approverType,
          approverId: approverDto.approverId,
          order: approverDto.order || 0,
        });
      }
      return this.levelRepository.findOne({
        where: { id: saved.id },
        relations: ['approvers'],
      }) as Promise<ApprovalMatrixLevel>;
    }

    const level = this.levelRepository.create(dto);
    return this.levelRepository.save(level);
  }

  async updateLevel(id: string, dto: UpdateApprovalMatrixLevelDto): Promise<ApprovalMatrixLevel> {
    const level = await this.levelRepository.findOne({ where: { id } });
    if (!level) throw new NotFoundException(`Level ${id} not found`);
    Object.assign(level, dto);
    return this.levelRepository.save(level);
  }

  async removeLevel(id: string): Promise<void> {
    const level = await this.levelRepository.findOne({ where: { id } });
    if (!level) throw new NotFoundException(`Level ${id} not found`);
    await this.levelRepository.remove(level);
  }

  // Approvers
  async addApprover(levelId: string, dto: CreateApproverDto): Promise<ApprovalMatrixApprover> {
    const level = await this.levelRepository.findOne({ where: { id: levelId } });
    if (!level) throw new NotFoundException(`Level ${levelId} not found`);
    const approver = this.approverRepository.create({
      approvalMatrixLevelId: levelId,
      ...dto,
    });
    return this.approverRepository.save(approver);
  }

  async removeApprover(id: string): Promise<void> {
    const approver = await this.approverRepository.findOne({ where: { id } });
    if (!approver) throw new NotFoundException(`Approver ${id} not found`);
    await this.approverRepository.remove(approver);
  }

  // Rules
  async createRule(dto: CreateApprovalMatrixRuleDto): Promise<ApprovalMatrixRule> {
    await this.findOne(dto.approvalMatrixId);
    const rule = this.ruleRepository.create(dto);
    return this.ruleRepository.save(rule);
  }

  async updateRule(id: string, dto: UpdateApprovalMatrixRuleDto): Promise<ApprovalMatrixRule> {
    const rule = await this.ruleRepository.findOne({ where: { id } });
    if (!rule) throw new NotFoundException(`Rule ${id} not found`);
    Object.assign(rule, dto);
    return this.ruleRepository.save(rule);
  }

  async removeRule(id: string): Promise<void> {
    const rule = await this.ruleRepository.findOne({ where: { id } });
    if (!rule) throw new NotFoundException(`Rule ${id} not found`);
    await this.ruleRepository.remove(rule);
  }

  // Resolve the matching matrix for a given context
  async resolveMatrix(dto: ResolveApprovalMatrixDto): Promise<ApprovalMatrix | null> {
    const matrices = await this.matrixRepository.find({
      where: { entityType: dto.entityType, status: 'active' },
      relations: ['levels', 'levels.approvers', 'rules'],
      order: { createdAt: 'DESC' },
    });

    for (const matrix of matrices) {
      if (this.matchesRules(matrix, dto.context)) {
        return matrix;
      }
    }

    // Return the first matrix with no rules (default)
    const defaultMatrix = matrices.find((m) => !m.rules || m.rules.length === 0);
    return defaultMatrix || null;
  }

  private matchesRules(matrix: ApprovalMatrix, context: Record<string, any>): boolean {
    if (!matrix.rules || matrix.rules.length === 0) return false;

    return matrix.rules.every((rule) => {
      const contextValue = this.getNestedValue(context, rule.field);
      switch (rule.operator) {
        case 'equals': return String(contextValue) === rule.value;
        case 'not_equals': return String(contextValue) !== rule.value;
        case 'greater_than': return Number(contextValue) > Number(rule.value);
        case 'less_than': return Number(contextValue) < Number(rule.value);
        case 'contains': return String(contextValue).includes(rule.value);
        case 'in': return rule.value.split(',').map((v) => v.trim()).includes(String(contextValue));
        default: return false;
      }
    });
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}
