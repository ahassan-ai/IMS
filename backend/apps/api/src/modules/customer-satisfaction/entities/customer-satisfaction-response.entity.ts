import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CustomerSatisfactionSurvey } from './customer-satisfaction-survey.entity';

@Entity('customer_satisfaction_responses')
export class CustomerSatisfactionResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CustomerSatisfactionSurvey, s => s.responses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'surveyId' })
  survey: CustomerSatisfactionSurvey;

  @Column({ type: 'uuid' })
  surveyId: string;

  @Column({ nullable: true })
  respondentName: string;

  @Column({ nullable: true })
  respondentEmail: string;

  @Column({ nullable: true })
  department: string;

  @Column({ type: 'date' })
  responseDate: Date;

  @Column({ type: 'jsonb' })
  scores: object;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @Column({ type: 'int', nullable: true })
  overallScore: number;

  @CreateDateColumn()
  createdAt: Date;
}
