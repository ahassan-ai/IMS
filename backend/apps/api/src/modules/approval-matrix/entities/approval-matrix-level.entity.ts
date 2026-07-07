import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ApprovalMatrix } from './approval-matrix.entity';
import { ApprovalMatrixApprover } from './approval-matrix-approver.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('approval_matrix_levels')
export class ApprovalMatrixLevel extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  approvalMatrixId: string;

  @ManyToOne(() => ApprovalMatrix, (m) => m.levels, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'approvalMatrixId' })
  approvalMatrix: ApprovalMatrix;

  @Column({ type: 'int' })
  level: number;

  @Column()
  name: string;

  @Column({ default: 'sequential' })
  approvalType: string;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, unknown>;

  @OneToMany(() => ApprovalMatrixApprover, (a) => a.level, { cascade: true })
  approvers: ApprovalMatrixApprover[];

  @CreateDateColumn()
  createdAt: Date;
}
