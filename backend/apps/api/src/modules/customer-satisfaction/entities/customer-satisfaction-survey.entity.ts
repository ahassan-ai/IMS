import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { CustomerSatisfactionResponse } from './customer-satisfaction-response.entity';
import { SatisfactionGapAnalysis } from './satisfaction-gap-analysis.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('customer_satisfaction_surveys')
export class CustomerSatisfactionSurvey extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  surveyNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  surveyType: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ default: 'draft' })
  status: string;

  @OneToMany(() => CustomerSatisfactionResponse, r => r.survey, { cascade: true })
  responses: CustomerSatisfactionResponse[];

  @OneToMany(() => SatisfactionGapAnalysis, g => g.survey, { cascade: true })
  gapAnalyses: SatisfactionGapAnalysis[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
