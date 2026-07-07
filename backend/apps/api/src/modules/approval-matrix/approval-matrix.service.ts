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
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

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
    private auditTrailService: AuditTrailService,
  ) {}

  // Matrices
  async duplicate(id: string, name?: string, userId?: string): Promise<ApprovalMatrix> {
    const duplicated = await duplicateEntity(this.matrixRepository, id, (clone) => {
      if (name) clone.name = name;
      clone.status = 'draft';
      return clone;
    });
    await this.auditTrailService.log({
      entityType: 'approval_matrix',
      entityId: duplicated.id,
      action: 'approval_matrix.duplicated',
      metadata: { name: duplicated.name, sourceMatrixId: id },
      userId,
    });
    return duplicated;
  }

  async create(dto: CreateApprovalMatrixDto, userId?: string): Promise<ApprovalMatrix> {
    const matrix = this.matrixRepository.create(dto);
    const saved = await this.matrixRepository.save(matrix);
    await this.auditTrailService.log({
      entityType: 'approval_matrix',
      entityId: saved.id,
      action: 'approval_matrix.created',
      metadata: { name: saved.name, entityType: saved.entityType },
      userId,
    });
    return saved;
  }

  async findAll(filter?: { entityType?: string; status?: string }): Promise<ApprovalMatrix[]> {
    const where: Record<string, unknown> = {};
    if (filter?.entityType) where.entityType = filter.entityType;
    if (filter?.status) where.status = filter.status;
    return this.matrixRepository.find({
      where,
      relations: {
    levels: {
                                            approvers: true
    },
    rules: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ApprovalMatrix> {
    const matrix = await this.matrixRepository.findOne({
      where: { id },
      relations: {
    levels: {
                                            approvers: true
    },
    rules: true
},
    });
    if (!matrix) throw new NotFoundException(`Approval matrix ${id} not found`);
    return matrix;
  }

  async update(id: string, dto: UpdateApprovalMatrixDto, userId?: string): Promise<ApprovalMatrix> {
    const matrix = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (matrix as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(matrix, dto);
    const saved = await this.matrixRepository.save(matrix);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'approval_matrix',
        entityId: id,
        action: 'approval_matrix.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const matrix = await this.findOne(id);
    await this.matrixRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'approval_matrix',
      entityId: id,
      action: 'approval_matrix.deleted',
      metadata: { name: matrix.name },
      userId,
    });
  }

  async publish(id: string, userId?: string): Promise<ApprovalMatrix> {
    const matrix = await this.findOne(id);
    if (!matrix.levels || matrix.levels.length === 0) {
      throw new BadRequestException('Matrix must have at least one level');
    }
    matrix.status = 'active';
    const saved = await this.matrixRepository.save(matrix);
    await this.auditTrailService.log({
      entityType: 'approval_matrix',
      entityId: id,
      action: 'approval_matrix.published',
      metadata: { name: saved.name },
      userId,
    });
    return saved;
  }

  // Levels
  async createLevel(dto: CreateApprovalMatrixLevelDto, userId?: string): Promise<ApprovalMatrixLevel> {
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
      const result = await this.levelRepository.findOne({
        where: { id: saved.id },
        relations: {
    approvers: true
},
      }) as unknown as ApprovalMatrixLevel;
      await this.auditTrailService.log({
        entityType: 'approval_matrix_level',
        entityId: saved.id,
        action: 'approval_matrix.level.created',
        metadata: { name: saved.name, level: saved.level, approvalMatrixId: saved.approvalMatrixId },
        userId,
      });
      return result;
    }

    const level = this.levelRepository.create(dto);
    const saved = await this.levelRepository.save(level);
    await this.auditTrailService.log({
      entityType: 'approval_matrix_level',
      entityId: saved.id,
      action: 'approval_matrix.level.created',
      metadata: { name: saved.name, level: saved.level, approvalMatrixId: saved.approvalMatrixId },
      userId,
    });
    return saved;
  }

  async updateLevel(id: string, dto: UpdateApprovalMatrixLevelDto, userId?: string): Promise<ApprovalMatrixLevel> {
    const level = await this.levelRepository.findOne({ where: { id } });
    if (!level) throw new NotFoundException(`Level ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (level as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(level, dto);
    const saved = await this.levelRepository.save(level);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'approval_matrix_level',
        entityId: id,
        action: 'approval_matrix.level.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async removeLevel(id: string, userId?: string): Promise<void> {
    const level = await this.levelRepository.findOne({ where: { id } });
    if (!level) throw new NotFoundException(`Level ${id} not found`);
    await this.levelRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'approval_matrix_level',
      entityId: id,
      action: 'approval_matrix.level.deleted',
      metadata: { name: level.name },
      userId,
    });
  }

  // Approvers
  async addApprover(levelId: string, dto: CreateApproverDto, userId?: string): Promise<ApprovalMatrixApprover> {
    const level = await this.levelRepository.findOne({ where: { id: levelId } });
    if (!level) throw new NotFoundException(`Level ${levelId} not found`);
    const approver = this.approverRepository.create({
      approvalMatrixLevelId: levelId,
      ...dto,
    });
    const saved = await this.approverRepository.save(approver);
    await this.auditTrailService.log({
      entityType: 'approval_matrix_approver',
      entityId: saved.id,
      action: 'approval_matrix.approver.created',
      metadata: { approverType: saved.approverType, approverId: saved.approverId, levelId },
      userId,
    });
    return saved;
  }

  async removeApprover(id: string, userId?: string): Promise<void> {
    const approver = await this.approverRepository.findOne({ where: { id } });
    if (!approver) throw new NotFoundException(`Approver ${id} not found`);
    await this.approverRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'approval_matrix_approver',
      entityId: id,
      action: 'approval_matrix.approver.deleted',
      metadata: { approverType: approver.approverType, approverId: approver.approverId },
      userId,
    });
  }

  // Rules
  async createRule(dto: CreateApprovalMatrixRuleDto, userId?: string): Promise<ApprovalMatrixRule> {
    await this.findOne(dto.approvalMatrixId);
    const rule = this.ruleRepository.create(dto);
    const saved = await this.ruleRepository.save(rule);
    await this.auditTrailService.log({
      entityType: 'approval_matrix_rule',
      entityId: saved.id,
      action: 'approval_matrix.rule.created',
      metadata: { field: saved.field, operator: saved.operator, value: saved.value, approvalMatrixId: saved.approvalMatrixId },
      userId,
    });
    return saved;
  }

  async updateRule(id: string, dto: UpdateApprovalMatrixRuleDto, userId?: string): Promise<ApprovalMatrixRule> {
    const rule = await this.ruleRepository.findOne({ where: { id } });
    if (!rule) throw new NotFoundException(`Rule ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (rule as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(rule, dto);
    const saved = await this.ruleRepository.save(rule);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'approval_matrix_rule',
        entityId: id,
        action: 'approval_matrix.rule.updated',
        changes,
        metadata: { field: saved.field },
        userId,
      });
    }
    return saved;
  }

  async removeRule(id: string, userId?: string): Promise<void> {
    const rule = await this.ruleRepository.findOne({ where: { id } });
    if (!rule) throw new NotFoundException(`Rule ${id} not found`);
    await this.ruleRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'approval_matrix_rule',
      entityId: id,
      action: 'approval_matrix.rule.deleted',
      metadata: { field: rule.field },
      userId,
    });
  }

  // Resolve the matching matrix for a given context
  async resolveMatrix(dto: ResolveApprovalMatrixDto): Promise<ApprovalMatrix | null> {
    const matrices = await this.matrixRepository.find({
      where: { entityType: dto.entityType, status: 'active' },
      relations: {
    levels: {
                                            approvers: true
    },
    rules: true
},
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

  private matchesRules(matrix: ApprovalMatrix, context: Record<string, unknown>): boolean {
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

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    let current: Record<string, unknown> | undefined = obj;
    for (const key of path.split('.')) {
      if (current == null) return undefined;
      current = current[key] as Record<string, unknown> | undefined;
    }
    return current;
  }
}
