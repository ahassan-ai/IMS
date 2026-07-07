import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Supplier } from './supplier.entity';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('supplier_evaluations')
export class SupplierEvaluation extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Supplier, s => s.evaluations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supplierId' })
  supplier: Supplier;

  @Column({ type: 'uuid' })
  supplierId: string;

  @Column({ type: 'date' })
  evaluationDate: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'evaluatorId' })
  evaluator: User;

  @Column({ type: 'uuid', nullable: true })
  evaluatorId: string;

  @Column({ type: 'jsonb', nullable: true })
  criteriaScores: object;

  @Column({ type: 'int' })
  totalScore: number;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @CreateDateColumn()
  createdAt: Date;
}
