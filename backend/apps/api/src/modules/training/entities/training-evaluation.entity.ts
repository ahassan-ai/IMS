import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { TrainingEnrollment } from './training-enrollment.entity';

@Entity('training_evaluations')
export class TrainingEvaluation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TrainingEnrollment, e => e.evaluations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'enrollmentId' })
  enrollment: TrainingEnrollment;

  @Column({ type: 'uuid' })
  enrollmentId: string;

  @Column({ type: 'date' })
  evaluationDate: Date;

  @Column({ type: 'int', nullable: true })
  effectivenessLevel: number;

  @Column({ type: 'text', nullable: true })
  feedback: string;

  @CreateDateColumn()
  createdAt: Date;
}
