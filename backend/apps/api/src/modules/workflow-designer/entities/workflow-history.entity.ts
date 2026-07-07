import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { WorkflowInstance } from './workflow-instance.entity';

@Entity('workflow_history')
export class WorkflowHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  workflowInstanceId: string;

  @ManyToOne(() => WorkflowInstance, (inst) => inst.history, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflowInstanceId' })
  workflowInstance: WorkflowInstance;

  @Column({ type: 'uuid', nullable: true })
  fromStageId: string;

  @Column({ type: 'uuid', nullable: true })
  toStageId: string;

  @Column()
  action: string;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;
}
