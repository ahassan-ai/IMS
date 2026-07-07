import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

export const PIA_STATUSES = ['draft', 'in_review', 'approved', 'rejected'] as const;
export const PIA_RISK_LEVELS = ['low', 'medium', 'high', 'very_high'] as const;

@Entity('privacy_impact_assessments')
export class PrivacyImpactAssessment extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  assessmentNumber: string;

  @Column()
  projectName: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  dataProcessed: string;

  @Column({ type: 'text' })
  risksIdentified: string;

  @Column({ type: 'text', nullable: true })
  mitigationMeasures: string;

  @Column({ default: 'low' })
  riskLevel: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ type: 'uuid', nullable: true })
  reviewedById: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'reviewedById' })
  reviewedBy: User;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt: Date;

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
