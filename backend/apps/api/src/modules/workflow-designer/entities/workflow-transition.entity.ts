import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { WorkflowDefinition } from './workflow-definition.entity';
import { WorkflowStage } from './workflow-stage.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('workflow_transitions')
export class WorkflowTransition extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  workflowDefinitionId: string;

  @ManyToOne(() => WorkflowDefinition, (def) => def.transitions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflowDefinitionId' })
  workflowDefinition: WorkflowDefinition;

  @Column({ type: 'uuid' })
  fromStageId: string;

  @ManyToOne(() => WorkflowStage, (stage) => stage.outgoingTransitions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'fromStageId' })
  fromStage: WorkflowStage;

  @Column({ type: 'uuid' })
  toStageId: string;

  @ManyToOne(() => WorkflowStage, (stage) => stage.incomingTransitions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'toStageId' })
  toStage: WorkflowStage;

  @Column()
  name: string;

  @Column({ nullable: true })
  label: string;

  @Column({ type: 'text', nullable: true })
  conditionExpression: string;

  @Column({ type: 'jsonb', nullable: true })
  conditionConfig: Record<string, unknown>;

  @Column({ default: true })
  isAutomatic: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
