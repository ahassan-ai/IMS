import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { TrainingCourse } from './training-course.entity';
import { User } from '../../users/entities/user.entity';
import { TrainingEvaluation } from './training-evaluation.entity';

@Entity('training_enrollments')
export class TrainingEnrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TrainingCourse, c => c.enrollments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'courseId' })
  course: TrainingCourse;

  @Column({ type: 'uuid' })
  courseId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @Column({ type: 'date' })
  enrollmentDate: Date;

  @Column({ default: 'enrolled' })
  status: string;

  @Column({ type: 'date', nullable: true })
  completionDate: Date;

  @Column({ type: 'int', nullable: true })
  score: number;

  @Column({ nullable: true })
  certificateUrl: string;

  @Column({ type: 'decimal', nullable: true })
  hours: number;

  @OneToMany(() => TrainingEvaluation, e => e.enrollment, { cascade: true })
  evaluations: TrainingEvaluation[];

  @CreateDateColumn()
  createdAt: Date;
}
