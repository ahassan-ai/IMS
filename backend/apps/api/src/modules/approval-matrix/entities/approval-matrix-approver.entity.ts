import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApprovalMatrixLevel } from './approval-matrix-level.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('approval_matrix_approvers')
export class ApprovalMatrixApprover extends SoftDeleteMixin {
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
