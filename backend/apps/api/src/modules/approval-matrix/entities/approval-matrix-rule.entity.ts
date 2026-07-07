import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApprovalMatrix } from './approval-matrix.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('approval_matrix_rules')
export class ApprovalMatrixRule extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  approvalMatrixId: string;

  @ManyToOne(() => ApprovalMatrix, (m) => m.rules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'approvalMatrixId' })
  approvalMatrix: ApprovalMatrix;

  @Column()
  field: string;

  @Column()
  operator: string;

  @Column({ type: 'text' })
  value: string;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;
}
