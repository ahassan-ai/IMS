import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowDefinition } from './entities/workflow-definition.entity';
import { WorkflowStage } from './entities/workflow-stage.entity';
import { WorkflowTransition } from './entities/workflow-transition.entity';
import { WorkflowInstance } from './entities/workflow-instance.entity';
import { WorkflowHistory } from './entities/workflow-history.entity';
import { StartWorkflowInstanceDto, ExecuteTransitionDto } from './dto/workflow-designer.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class WorkflowInstanceService {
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
    private auditTrailService: AuditTrailService,
  ) {}

  async startInstance(dto: StartWorkflowInstanceDto, userId?: string): Promise<WorkflowInstance> {
    const def = await this.workflowDefRepository.findOne({
      where: { id: dto.workflowDefinitionId },
      relations: { stages: true },
    });
    if (!def) throw new NotFoundException(`Workflow definition ${dto.workflowDefinitionId} not found`);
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
      userId: userId || dto.context?.startedBy,
      metadata: dto.context,
    } as unknown as Partial<WorkflowHistory>);

    await this.auditTrailService.log({
      entityType: 'workflow_instance',
      entityId: saved.id,
      action: 'workflow.instance.started',
      metadata: { workflowDefinitionId: dto.workflowDefinitionId, entityType: dto.entityType, entityId: dto.entityId },
      userId,
    });

    return this.instanceRepository.findOne({
      where: { id: saved.id },
      relations: {
    workflowDefinition: true,
    currentStage: true,
    history: true
},
    }) as Promise<WorkflowInstance>;
  }

  async findInstanceById(id: string): Promise<WorkflowInstance> {
    const instance = await this.instanceRepository.findOne({
      where: { id },
      relations: {
    workflowDefinition: {
                                            stages: true,
                                            transitions: true
    },
    currentStage: true,
    history: true
},
    });
    if (!instance) throw new NotFoundException(`Workflow instance ${id} not found`);
    return instance;
  }

  async findInstancesByEntity(entityType: string, entityId: string): Promise<WorkflowInstance[]> {
    return this.instanceRepository.find({
      where: { entityType, entityId },
      relations: {
    workflowDefinition: true,
    currentStage: true,
    history: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findAllInstances(filter?: { status?: string; entityType?: string }): Promise<WorkflowInstance[]> {
    const where: { status?: string; entityType?: string } = {};
    if (filter?.status) where.status = filter.status;
    if (filter?.entityType) where.entityType = filter.entityType;
    return this.instanceRepository.find({
      where,
      relations: {
    workflowDefinition: true,
    currentStage: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async executeTransition(id: string, dto: ExecuteTransitionDto, userId?: string): Promise<WorkflowInstance> {
    const instance = await this.findInstanceById(id);
    if (instance.status !== 'active') {
      throw new BadRequestException('Workflow instance is not active');
    }

    const transition = await this.transitionRepository.findOne({
      where: { id: dto.transitionId },
      relations: {
    fromStage: true,
    toStage: true
},
    });
    if (!transition) throw new NotFoundException(`Transition ${dto.transitionId} not found`);

    if (transition.fromStageId !== instance.currentStageId) {
      throw new BadRequestException('Invalid transition for current stage');
    }

    if (transition.conditionExpression || transition.conditionConfig) {
      const passes = await this.evaluateCondition(transition, instance);
      if (!passes) {
        throw new BadRequestException('Transition condition not met');
      }
    }

    const fromStageId = instance.currentStageId;
    instance.currentStageId = transition.toStageId;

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
      userId: userId || dto.userId,
      metadata: dto.metadata,
    } as unknown as Partial<WorkflowHistory>);

    await this.auditTrailService.log({
      entityType: 'workflow_instance',
      entityId: id,
      action: 'workflow.instance.transitioned',
      metadata: { transitionId: dto.transitionId, fromStageId, toStageId: transition.toStageId, comment: dto.comment },
      userId,
    });

    if (instance.status === 'active') {
      await this.processAutomaticTransitions(instance);
    }

    return this.findInstanceById(instance.id);
  }

  async terminateInstance(id: string, reason?: string, userId?: string): Promise<WorkflowInstance> {
    const instance = await this.findInstanceById(id);
    instance.status = 'terminated';
    await this.instanceRepository.save(instance);
    await this.historyRepository.save({
      workflowInstanceId: instance.id,
      fromStageId: instance.currentStageId,
      action: 'terminated',
      comment: reason || 'Workflow instance terminated',
      userId,
    } as unknown as Partial<WorkflowHistory>);
    await this.auditTrailService.log({
      entityType: 'workflow_instance',
      entityId: id,
      action: 'workflow.instance.terminated',
      metadata: { reason: reason || 'No reason provided' },
      userId,
    });
    return this.findInstanceById(id);
  }

  async getInstanceHistory(id: string): Promise<WorkflowHistory[]> {
    return this.historyRepository.find({
      where: { workflowInstanceId: id },
      order: { createdAt: 'ASC' },
    });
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

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split('.').reduce<unknown>((current: unknown, key: string) => {
      if (current && typeof current === 'object') return (current as Record<string, unknown>)[key];
      return undefined;
    }, obj);
  }

  private async processAutomaticTransitions(instance: WorkflowInstance): Promise<void> {
    const currentStage = await this.stageRepository.findOne({ where: { id: instance.currentStageId } });
    if (!currentStage) return;

    const autoTransitions = await this.transitionRepository.find({
      where: { fromStageId: instance.currentStageId, isAutomatic: true },
      relations: {
    toStage: true
},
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
        } as unknown as Partial<WorkflowHistory>);
      }
    }
  }
}
