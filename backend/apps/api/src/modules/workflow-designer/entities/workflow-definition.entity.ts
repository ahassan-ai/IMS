import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { WorkflowStage } from './workflow-stage.entity';
import { WorkflowTransition } from './workflow-transition.entity';
import { WorkflowInstance } from './workflow-instance.entity';

@Entity('workflow_definitions')
export class WorkflowDefinition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column()
  entityType: string;

  @Column({ default: 1 })
  version: number;

  @Column({ default: 'draft' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, any>;

  @OneToMany(() => WorkflowStage, (stage) => stage.workflowDefinition, { cascade: true })
  stages: WorkflowStage[];

  @OneToMany(() => WorkflowTransition, (transition) => transition.workflowDefinition, { cascade: true })
  transitions: WorkflowTransition[];

  @OneToMany(() => WorkflowInstance, (instance) => instance.workflowDefinition)
  instances: WorkflowInstance[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
