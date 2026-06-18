import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowDefinition } from './entities/workflow-definition.entity';
import { WorkflowStage } from './entities/workflow-stage.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { WorkflowInstance } from './entities/workflow-instance.entity';
import { WorkflowHistory } from './entities/workflow-history.entity';
import {
  CreateWorkflowDefinitionDto,
  UpdateWorkflowDefinitionDto,
  CreateWorkflowStageDto,
  UpdateWorkflowStageDto,
  CreateWorkflowTransitionDto,
  UpdateWorkflowTransitionDto,
  StartWorkflowInstanceDto,
  ExecuteTransitionDto,
  SaveWorkflowDto,
} from './dto/workflow-designer.dto';

@Injectable()
export class WorkflowDesignerService {
  constructor(
    @InjectRepository(WorkflowDefinition)
    private workflowDefRepository: Repository<WorkflowDefinition>,
    @InjectRepository(WorkflowStage)
    private stageRepository: Repository<WorkflowStage>,
    @InjectRepository(WorkflowTransition)
    private transitionRepository: Repository<WorkflowTransition>,
    @InjectRepository(WorkflowInstance)
    private instanceRepository: Repository<WorkflowInstance>,
    @InjectRepository(WorkflowHistory)
    private historyRepository: Repository<WorkflowHistory>,
  ) {}

  // Workflow Definitions
  async createDefinition(dto: CreateWorkflowDefinitionDto): Promise<WorkflowDefinition> {
    const def = this.workflowDefRepository.create(dto);
    return this.workflowDefRepository.save(def);
  }

  async findAllDefinitions(filter?: { entityType?: string; status?: string }): Promise<WorkflowDefinition[]> {
    const where: any = {};
    if (filter?.entityType) where.entityType = filter.entityType;
    if (filter?.status) where.status = filter.status;
    return this.workflowDefRepository.find({
      where,
      relations: ['stages', 'transitions'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findDefinitionById(id: string): Promise<WorkflowDefinition> {
    const def = await this.workflowDefRepository.findOne({
      where: { id },
      relations: ['stages', 'transitions'],
    });
    if (!def) throw new NotFoundException(`Workflow definition ${id} not found`);
    return def;
  }

  async updateDefinition(id: string, dto: UpdateWorkflowDefinitionDto): Promise<WorkflowDefinition> {
    const def = await this.findDefinitionById(id);
    Object.assign(def, dto);
    return this.workflowDefRepository.save(def);
  }

  async removeDefinition(id: string): Promise<void> {
    const def = await this.findDefinitionById(id);
    await this.workflowDefRepository.remove(def);
  }

  async publishDefinition(id: string): Promise<WorkflowDefinition> {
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
    return this.workflowDefRepository.save(def);
  }

  // Stages
  async createStage(dto: CreateWorkflowStageDto): Promise<WorkflowStage> {
    await this.findDefinitionById(dto.workflowDefinitionId);
    const stage = this.stageRepository.create(dto);
    return this.stageRepository.save(stage);
  }

  async updateStage(id: string, dto: UpdateWorkflowStageDto): Promise<WorkflowStage> {
    const stage = await this.stageRepository.findOne({ where: { id } });
    if (!stage) throw new NotFoundException(`Stage ${id} not found`);
    Object.assign(stage, dto);
    return this.stageRepository.save(stage);
  }

  async removeStage(id: string): Promise<void> {
    const stage = await this.stageRepository.findOne({ where: { id } });
    if (!stage) throw new NotFoundException(`Stage ${id} not found`);
    await this.stageRepository.remove(stage);
  }

  // Transitions
  async createTransition(dto: CreateWorkflowTransitionDto): Promise<WorkflowTransition> {
    await this.findDefinitionById(dto.workflowDefinitionId);
    const transition = this.transitionRepository.create(dto);
    return this.transitionRepository.save(transition);
  }

  async updateTransition(id: string, dto: UpdateWorkflowTransitionDto): Promise<WorkflowTransition> {
    const transition = await this.transitionRepository.findOne({ where: { id } });
    if (!transition) throw new NotFoundException(`Transition ${id} not found`);
    Object.assign(transition, dto);
    return this.transitionRepository.save(transition);
  }

  async removeTransition(id: string): Promise<void> {
    const transition = await this.transitionRepository.findOne({ where: { id } });
    if (!transition) throw new NotFoundException(`Transition ${id} not found`);
    await this.transitionRepository.remove(transition);
  }

  // Save full workflow (canvas)
  async saveWorkflow(dto: SaveWorkflowDto): Promise<WorkflowDefinition> {
    const defId = dto.definition.id;
    const def = await this.findDefinitionById(defId);

    // Update definition config
    if (dto.definition.config) {
      def.config = dto.definition.config;
      await this.workflowDefRepository.save(def);
    }

    // Get existing stages and transitions
    const existingStages = await this.stageRepository.find({ where: { workflowDefinitionId: defId } });
    const existingTransitions = await this.transitionRepository.find({ where: { workflowDefinitionId: defId } });

    const incomingStageIds = new Set(dto.stages.map((s: any) => s.id).filter(Boolean));
    const incomingTransitionIds = new Set(dto.transitions.map((t: any) => t.id).filter(Boolean));

    // Remove deleted stages and transitions
    for (const stage of existingStages) {
      if (!incomingStageIds.has(stage.id)) {
        await this.stageRepository.remove(stage);
      }
    }
    for (const transition of existingTransitions) {
      if (!incomingTransitionIds.has(transition.id)) {
        await this.transitionRepository.remove(transition);
      }
    }

    // Upsert stages
    for (const stageDto of dto.stages) {
      if (stageDto.id && incomingStageIds.has(stageDto.id)) {
        await this.stageRepository.update(stageDto.id, stageDto);
      } else {
        await this.stageRepository.save(this.stageRepository.create({ ...stageDto, workflowDefinitionId: defId }));
      }
    }

    // Upsert transitions
    for (const transitionDto of dto.transitions) {
      if (transitionDto.id && incomingTransitionIds.has(transitionDto.id)) {
        await this.transitionRepository.update(transitionDto.id, transitionDto);
      } else {
        await this.transitionRepository.save(this.transitionRepository.create({ ...transitionDto, workflowDefinitionId: defId }));
      }
    }

    return this.findDefinitionById(defId);
  }

  // Workflow Instances
  async startInstance(dto: StartWorkflowInstanceDto): Promise<WorkflowInstance> {
    const def = await this.findDefinitionById(dto.workflowDefinitionId);
    if (def.status !== 'active') {
      throw new BadRequestException('Workflow definition is not active');
    }

    const startStage = def.stages.find((s) => s.type === 'start');
    if (!startStage) {
      throw new BadRequestException('No start stage found');
    }

    const existing = await this.instanceRepository.findOne({
      where: { entityType: dto.entityType, entityId: dto.entityId, status: 'active' },
    });
    if (existing) {
      throw new BadRequestException('An active workflow instance already exists for this entity');
    }

    const instance = this.instanceRepository.create({
      workflowDefinitionId: dto.workflowDefinitionId,
      entityType: dto.entityType,
      entityId: dto.entityId,
      currentStageId: startStage.id,
      context: dto.context || {},
    });

    const saved = await this.instanceRepository.save(instance);

    await this.historyRepository.save({
      workflowInstanceId: saved.id,
      toStageId: startStage.id,
      action: 'started',
      comment: 'Workflow instance started',
      userId: dto.context?.startedBy,
      metadata: dto.context,
    } as any);

    return this.instanceRepository.findOne({
      where: { id: saved.id },
      relations: ['workflowDefinition', 'currentStage', 'history'],
    }) as Promise<WorkflowInstance>;
  }

  async findInstanceById(id: string): Promise<WorkflowInstance> {
    const instance = await this.instanceRepository.findOne({
      where: { id },
      relations: ['workflowDefinition', 'workflowDefinition.stages', 'workflowDefinition.transitions', 'currentStage', 'history'],
    });
    if (!instance) throw new NotFoundException(`Workflow instance ${id} not found`);
    return instance;
  }

  async findInstancesByEntity(entityType: string, entityId: string): Promise<WorkflowInstance[]> {
    return this.instanceRepository.find({
      where: { entityType, entityId },
      relations: ['workflowDefinition', 'currentStage', 'history'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllInstances(filter?: { status?: string; entityType?: string }): Promise<WorkflowInstance[]> {
    const where: any = {};
    if (filter?.status) where.status = filter.status;
    if (filter?.entityType) where.entityType = filter.entityType;
    return this.instanceRepository.find({
      where,
      relations: ['workflowDefinition', 'currentStage'],
      order: { createdAt: 'DESC' },
    });
  }

  async executeTransition(id: string, dto: ExecuteTransitionDto): Promise<WorkflowInstance> {
    const instance = await this.findInstanceById(id);
    if (instance.status !== 'active') {
      throw new BadRequestException('Workflow instance is not active');
    }

    const transition = await this.transitionRepository.findOne({
      where: { id: dto.transitionId },
      relations: ['fromStage', 'toStage'],
    });
    if (!transition) throw new NotFoundException(`Transition ${dto.transitionId} not found`);

    if (transition.fromStageId !== instance.currentStageId) {
      throw new BadRequestException('Invalid transition for current stage');
    }

    // Evaluate conditional routing
    if (transition.conditionExpression || transition.conditionConfig) {
      const passes = await this.evaluateCondition(transition, instance);
      if (!passes) {
        throw new BadRequestException('Transition condition not met');
      }
    }

    const fromStageId = instance.currentStageId;
    instance.currentStageId = transition.toStageId;

    // Check if end stage
    const toStage = transition.toStage;
    if (toStage && toStage.type === 'end') {
      instance.status = 'completed';
    }

    await this.instanceRepository.save(instance);

    await this.historyRepository.save({
      workflowInstanceId: instance.id,
      fromStageId,
      toStageId: transition.toStageId,
      action: 'transition',
      comment: dto.comment || `Transitioned via ${transition.name}`,
      userId: dto.userId,
      metadata: dto.metadata,
    } as any);

    // Automatic transitions
    if (instance.status === 'active') {
      await this.processAutomaticTransitions(instance);
    }

    return this.findInstanceById(instance.id);
  }

  private async evaluateCondition(transition: WorkflowTransition, instance: WorkflowInstance): Promise<boolean> {
    if (transition.conditionConfig) {
      const { field, operator, value } = transition.conditionConfig;
      const contextValue = this.getNestedValue(instance.context, field as string);
      switch (operator) {
        case 'equals': return contextValue === value;
        case 'not_equals': return contextValue !== value;
        case 'greater_than': return Number(contextValue) > Number(value);
        case 'less_than': return Number(contextValue) < Number(value);
        case 'contains': return String(contextValue).includes(String(value));
        case 'in': return Array.isArray(value) && value.includes(contextValue);
        default: return true;
      }
    }
    return true;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private async processAutomaticTransitions(instance: WorkflowInstance): Promise<void> {
    const currentStage = await this.stageRepository.findOne({ where: { id: instance.currentStageId } });
    if (!currentStage) return;

    const autoTransitions = await this.transitionRepository.find({
      where: { fromStageId: instance.currentStageId, isAutomatic: true },
      relations: ['toStage'],
    });

    for (const transition of autoTransitions) {
      const passes = await this.evaluateCondition(transition, instance);
      if (passes) {
        instance.currentStageId = transition.toStageId;
        if (transition.toStage?.type === 'end') {
          instance.status = 'completed';
        }
        await this.instanceRepository.save(instance);
        await this.historyRepository.save({
          workflowInstanceId: instance.id,
          fromStageId: currentStage.id,
          toStageId: transition.toStageId,
          action: 'auto_transition',
          comment: `Automatic transition via ${transition.name}`,
        } as any);
      }
    }
  }

  async terminateInstance(id: string, reason?: string): Promise<WorkflowInstance> {
    const instance = await this.findInstanceById(id);
    instance.status = 'terminated';
    await this.instanceRepository.save(instance);
    await this.historyRepository.save({
      workflowInstanceId: instance.id,
      fromStageId: instance.currentStageId,
      action: 'terminated',
      comment: reason || 'Workflow instance terminated',
    } as any);
    return this.findInstanceById(id);
  }

  async getInstanceHistory(id: string): Promise<WorkflowHistory[]> {
    return this.historyRepository.find({
      where: { workflowInstanceId: id },
      order: { createdAt: 'ASC' },
    });
  }
}
