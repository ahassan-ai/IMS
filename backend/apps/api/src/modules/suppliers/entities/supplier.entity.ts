import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { SupplierEvaluation } from './supplier-evaluation.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('suppliers')
export class Supplier extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  supplierNumber: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  nameAr: string;

  @Column({ nullable: true })
  contactPerson: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true })
  category: string;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string;

  @Column({ type: 'date', nullable: true })
  approvalDate: Date;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'int', nullable: true })
  lastScore: number;

  @Column({ type: 'date', nullable: true })
  lastEvaluationDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => SupplierEvaluation, e => e.supplier, { cascade: true })
  evaluations: SupplierEvaluation[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
