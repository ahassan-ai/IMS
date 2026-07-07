import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowDefinition } from './entities/workflow-definition.entity';
import { WorkflowStage } from './entities/workflow-stage.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import {
  CreateWorkflowDefinitionDto,
  UpdateWorkflowDefinitionDto,
  CreateWorkflowStageDto,
  UpdateWorkflowStageDto,
  CreateWorkflowTransitionDto,
  UpdateWorkflowTransitionDto,
  SaveWorkflowDto,
} from './dto/workflow-designer.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class WorkflowDesignerService {
  constructor(
    @InjectRepository(WorkflowDefinition)
    private workflowDefRepository: Repository<WorkflowDefinition>,
    @InjectRepository(WorkflowStage)
    private stageRepository: Repository<WorkflowStage>,
    @InjectRepository(WorkflowTransition)
    private transitionRepository: Repository<WorkflowTransition>,
    private auditTrailService: AuditTrailService,
  ) {}

  async createDefinition(dto: CreateWorkflowDefinitionDto, userId?: string): Promise<WorkflowDefinition> {
    const def = this.workflowDefRepository.create(dto);
    const saved = await this.workflowDefRepository.save(def);
    await this.auditTrailService.log({
      entityType: 'workflow_definition',
      entityId: saved.id,
      action: 'workflow.definition.created',
      metadata: { name: saved.name, entityType: saved.entityType },
      userId,
    });
    return saved;
  }

  async findAllDefinitions(filter?: { entityType?: string; status?: string }): Promise<WorkflowDefinition[]> {
    const where: { entityType?: string; status?: string } = {};
    if (filter?.entityType) where.entityType = filter.entityType;
    if (filter?.status) where.status = filter.status;
    return this.workflowDefRepository.find({
      where,
      relations: {
    stages: true,
    transitions: true
},
      order: { updatedAt: 'DESC' },
    });
  }

  async findDefinitionById(id: string): Promise<WorkflowDefinition> {
    const def = await this.workflowDefRepository.findOne({
      where: { id },
      relations: {
    stages: true,
    transitions: true
},
    });
    if (!def) throw new NotFoundException(`Workflow definition ${id} not found`);
    return def;
  }

  async updateDefinition(id: string, dto: UpdateWorkflowDefinitionDto, userId?: string): Promise<WorkflowDefinition> {
    const def = await this.findDefinitionById(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (def as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(def, dto);
    const saved = await this.workflowDefRepository.save(def);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'workflow_definition',
        entityId: id,
        action: 'workflow.definition.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async removeDefinition(id: string, userId?: string): Promise<void> {
    const def = await this.findDefinitionById(id);
    await this.workflowDefRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'workflow_definition',
      entityId: id,
      action: 'workflow.definition.deleted',
      metadata: { name: def.name },
      userId,
    });
  }

  async publishDefinition(id: string, userId?: string): Promise<WorkflowDefinition> {
    const def = await this.findDefinitionById(id);
    if (def.stages.length < 2) {
      throw new BadRequestException('Workflow must have at least 2 stages');
    }
    const hasStart = def.stages.some((s) => s.type === 'start');
    const hasEnd = def.stages.some((s) => s.type === 'end');
    if (!hasStart || !hasEnd) {
      throw new BadRequestException('Workflow must have a start and an end stage');
    }
    def.status = 'active';
    def.version += 1;
    const saved = await this.workflowDefRepository.save(def);
    await this.auditTrailService.log({
      entityType: 'workflow_definition',
      entityId: id,
      action: 'workflow.definition.published',
      metadata: { name: saved.name, version: saved.version },
      userId,
    });
    return saved;
  }

  async createStage(dto: CreateWorkflowStageDto, userId?: string): Promise<WorkflowStage> {
    await this.findDefinitionById(dto.workflowDefinitionId);
    const stage = this.stageRepository.create(dto);
    const saved = await this.stageRepository.save(stage);
    await this.auditTrailService.log({
      entityType: 'workflow_stage',
      entityId: saved.id,
      action: 'workflow.stage.created',
      metadata: { name: saved.name, workflowDefinitionId: saved.workflowDefinitionId },
      userId,
    });
    return saved;
  }

  async updateStage(id: string, dto: UpdateWorkflowStageDto, userId?: string): Promise<WorkflowStage> {
    const stage = await this.stageRepository.findOne({ where: { id } });
    if (!stage) throw new NotFoundException(`Stage ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (stage as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(stage, dto);
    const saved = await this.stageRepository.save(stage);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'workflow_stage',
        entityId: id,
        action: 'workflow.stage.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async removeStage(id: string, userId?: string): Promise<void> {
    const stage = await this.stageRepository.findOne({ where: { id } });
    if (!stage) throw new NotFoundException(`Stage ${id} not found`);
    await this.stageRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'workflow_stage',
      entityId: id,
      action: 'workflow.stage.deleted',
      metadata: { name: stage.name },
      userId,
    });
  }

  async createTransition(dto: CreateWorkflowTransitionDto, userId?: string): Promise<WorkflowTransition> {
    await this.findDefinitionById(dto.workflowDefinitionId);
    const transition = this.transitionRepository.create(dto);
    const saved = await this.transitionRepository.save(transition);
    await this.auditTrailService.log({
      entityType: 'workflow_transition',
      entityId: saved.id,
      action: 'workflow.transition.created',
      metadata: { name: saved.name, workflowDefinitionId: saved.workflowDefinitionId },
      userId,
    });
    return saved;
  }

  async updateTransition(id: string, dto: UpdateWorkflowTransitionDto, userId?: string): Promise<WorkflowTransition> {
    const transition = await this.transitionRepository.findOne({ where: { id } });
    if (!transition) throw new NotFoundException(`Transition ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (transition as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(transition, dto);
    const saved = await this.transitionRepository.save(transition);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'workflow_transition',
        entityId: id,
        action: 'workflow.transition.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async removeTransition(id: string, userId?: string): Promise<void> {
    const transition = await this.transitionRepository.findOne({ where: { id } });
    if (!transition) throw new NotFoundException(`Transition ${id} not found`);
    await this.transitionRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'workflow_transition',
      entityId: id,
      action: 'workflow.transition.deleted',
      metadata: { name: transition.name },
      userId,
    });
  }

  async saveWorkflow(dto: SaveWorkflowDto, userId?: string): Promise<WorkflowDefinition> {
    const defId = dto.definition.id as string;
    const def = await this.findDefinitionById(defId);

    if (dto.definition.config) {
      def.config = dto.definition.config as Record<string, unknown>;
      await this.workflowDefRepository.save(def);
    }

    const existingStages = await this.stageRepository.find({ where: { workflowDefinitionId: defId } as any });
    const existingTransitions = await this.transitionRepository.find({ where: { workflowDefinitionId: defId } as any });

    const incomingStageIds = new Set(dto.stages.map((s) => s.id).filter((x): x is string => !!x));
    const incomingTransitionIds = new Set(dto.transitions.map((t) => t.id).filter((x): x is string => !!x));

    for (const stage of existingStages) {
      if (!incomingStageIds.has(stage.id)) {
        await this.stageRepository.update(stage.id, { deletedAt: new Date(), deletedBy: userId });
      }
    }
    for (const transition of existingTransitions) {
      if (!incomingTransitionIds.has(transition.id)) {
        await this.transitionRepository.update(transition.id, { deletedAt: new Date(), deletedBy: userId });
      }
    }

    for (const raw of dto.stages) {
      const stageDto = raw as Record<string, unknown>;
      const stageId = stageDto.id as string | undefined;
      if (stageId && incomingStageIds.has(stageId)) {
        await this.stageRepository.update(stageId, stageDto as any);
      } else {
        await this.stageRepository.save(this.stageRepository.create({ ...stageDto, workflowDefinitionId: defId } as any));
      }
    }

    for (const raw of dto.transitions) {
      const transitionDto = raw as Record<string, unknown>;
      const transId = transitionDto.id as string | undefined;
      if (transId && incomingTransitionIds.has(transId)) {
        await this.transitionRepository.update(transId, transitionDto as any);
      } else {
        await this.transitionRepository.save(this.transitionRepository.create({ ...transitionDto, workflowDefinitionId: defId } as any));
      }
    }

    const result = await this.findDefinitionById(defId);
    await this.auditTrailService.log({
      entityType: 'workflow_definition',
      entityId: defId,
      action: 'workflow.save',
      metadata: { name: result.name, stageCount: result.stages.length, transitionCount: result.transitions.length },
      userId,
    });
    return result;
  }
}
