import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TrainingPlan } from './training-plan.entity';
import { TrainingEnrollment } from './training-enrollment.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('training_courses')
export class TrainingCourse extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  courseNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => TrainingPlan, p => p.courses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'planId' })
  plan: TrainingPlan;

  @Column({ type: 'uuid', nullable: true })
  planId: string;

  @Column({ nullable: true })
  provider: string;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'int', nullable: true })
  duration: number;

  @Column({ nullable: true })
  durationUnit: string;

  @Column({ type: 'decimal', nullable: true })
  cost: number;

  @Column({ default: 'planned' })
  status: string;

  @OneToMany(() => TrainingEnrollment, e => e.course, { cascade: true })
  enrollments: TrainingEnrollment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
