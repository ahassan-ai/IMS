import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApprovalMatrixLevel } from './approval-matrix-level.entity';

@Entity('approval_matrix_approvers')
export class ApprovalMatrixApprover {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  approvalMatrixLevelId: string;

  @ManyToOne(() => ApprovalMatrixLevel, (l) => l.approvers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'approvalMatrixLevelId' })
  level: ApprovalMatrixLevel;

  @Column()
  approverType: string;

  @Column()
  approverId: string;

  @Column({ type: 'int', default: 0 })
  order: number;

  @CreateDateColumn()
  createdAt: Date;
}
