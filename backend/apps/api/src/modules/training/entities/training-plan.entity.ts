import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { TrainingCourse } from './training-course.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('training_plans')
export class TrainingPlan extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  planNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ default: 'draft' })
  status: string;

  @OneToMany(() => TrainingCourse, c => c.plan, { cascade: true })
  courses: TrainingCourse[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
