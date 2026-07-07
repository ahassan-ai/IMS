import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { WorkflowDefinition } from './workflow-definition.entity';
import { WorkflowTransition } from './workflow-transition.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('workflow_stages')
export class WorkflowStage extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  workflowDefinitionId: string;

  @ManyToOne(() => WorkflowDefinition, (def) => def.stages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflowDefinitionId' })
  workflowDefinition: WorkflowDefinition;

  @Column()
  name: string;

  @Column({ nullable: true })
  label: string;

  @Column({ default: 0 })
  order: number;

  @Column()
  type: string;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, unknown>;

  @Column({ type: 'float', default: 0 })
  positionX: number;

  @Column({ type: 'float', default: 0 })
  positionY: number;

  @Column({ type: 'simple-array', nullable: true })
  assignableRoles: string[];

  @Column({ type: 'simple-array', nullable: true })
  assignableUsers: string[];

  @OneToMany(() => WorkflowTransition, (t) => t.fromStage)
  outgoingTransitions: WorkflowTransition[];

  @OneToMany(() => WorkflowTransition, (t) => t.toStage)
  incomingTransitions: WorkflowTransition[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
