import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApprovalMatrixLevel } from './approval-matrix-level.entity';
import { ApprovalMatrixRule } from './approval-matrix-rule.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('approval_matrices')
export class ApprovalMatrix extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  entityType: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  config: Record<string, unknown>;

  @OneToMany(() => ApprovalMatrixLevel, (level) => level.approvalMatrix, { cascade: true })
  levels: ApprovalMatrixLevel[];

  @OneToMany(() => ApprovalMatrixRule, (rule) => rule.approvalMatrix, { cascade: true })
  rules: ApprovalMatrixRule[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
