import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('data_processing_records')
export class DataProcessingRecord extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  recordNumber: string;

  @Column()
  processName: string;

  @Column({ type: 'text' })
  purpose: string;

  @Column({ type: 'text' })
  dataCategories: string;

  @Column({ type: 'text' })
  dataSubjects: string;

  @Column({ type: 'text' })
  legalBasis: string;

  @Column({ type: 'text', nullable: true })
  retentionPeriod: string;

  @Column({ default: false })
  hasAutomatedDecisionMaking: boolean;

  @Column({ type: 'text', nullable: true })
  automatedDecisionDetails: string;

  @Column({ type: 'text', nullable: true })
  recipients: string;

  @Column({ type: 'text', nullable: true })
  thirdCountryTransfers: string;

  @Column({ type: 'text', nullable: true })
  safeguardsForTransfers: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  dataProtectionOfficerId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'dataProtectionOfficerId' })
  dataProtectionOfficer: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
