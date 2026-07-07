import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Audit } from './audit.entity';
import { User } from '../../users/entities/user.entity';

@Entity('audit_follow_ups')
export class AuditFollowUp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Audit, a => a.followUps, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ type: 'date', nullable: true })
  dueDate: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'date', nullable: true })
  verificationDate: string;

  @Column({ nullable: true })
  verificationResult: string;

  @Column({ type: 'uuid', nullable: true })
  closureRecommendedById: string;

  @Column({ type: 'uuid', nullable: true })
  closureApprovedById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}