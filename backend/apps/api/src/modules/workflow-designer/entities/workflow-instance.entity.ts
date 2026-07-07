import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { WorkflowDefinition } from './workflow-definition.entity';
import { WorkflowStage } from './workflow-stage.entity';
import { WorkflowHistory } from './workflow-history.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('workflow_instances')
export class WorkflowInstance extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  workflowDefinitionId: string;

  @ManyToOne(() => WorkflowDefinition, (def) => def.instances)
  @JoinColumn({ name: 'workflowDefinitionId' })
  workflowDefinition: WorkflowDefinition;

  @Column()
  entityType: string;

  @Column({ type: 'uuid' })
  entityId: string;

  @Column({ type: 'uuid', nullable: true })
  currentStageId: string;

  @ManyToOne(() => WorkflowStage, { nullable: true })
  @JoinColumn({ name: 'currentStageId' })
  currentStage: WorkflowStage;

  @Column({ default: 'active' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  context: Record<string, unknown>;

  @OneToMany(() => WorkflowHistory, (h) => h.workflowInstance, { cascade: true })
  history: WorkflowHistory[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
