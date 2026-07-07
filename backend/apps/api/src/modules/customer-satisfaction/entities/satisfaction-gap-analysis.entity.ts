import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CustomerSatisfactionSurvey } from './customer-satisfaction-survey.entity';
import { User } from '../../users/entities/user.entity';

@Entity('satisfaction_gap_analyses')
export class SatisfactionGapAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CustomerSatisfactionSurvey, s => s.gapAnalyses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'surveyId' })
  survey: CustomerSatisfactionSurvey;

  @Column({ type: 'uuid' })
  surveyId: string;

  @Column({ type: 'date' })
  analysisDate: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'analyzedById' })
  analyzedBy: User;

  @Column({ type: 'uuid', nullable: true })
  analyzedById: string;

  @Column({ type: 'int', nullable: true })
  overallScore: number;

  @Column({ type: 'int', nullable: true })
  targetScore: number;

  @Column({ type: 'int', nullable: true })
  gap: number | undefined;

  @Column({ type: 'jsonb', nullable: true })
  gaps: object;

  @Column({ type: 'text', nullable: true })
  actionItems: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
