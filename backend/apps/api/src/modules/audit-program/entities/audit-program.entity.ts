import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { AuditProgramDepartment } from './audit-program-department.entity';
import { AuditProgramSchedule } from './audit-program-schedule.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('audit_programs')
export class AuditProgram extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  year: number;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  objectives: string;

  @Column({ type: 'text', nullable: true })
  scope: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ default: true })
  riskBased: boolean;

  @Column({ type: 'text', nullable: true })
  reviewComments: string;

  @Column({ type: 'date', nullable: true })
  approvalDate: Date | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approvedById' })
  approvedBy: User;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string;

  @OneToMany(() => AuditProgramDepartment, apd => apd.program)
  programDepartments: AuditProgramDepartment[];

  @OneToMany(() => AuditProgramSchedule, aps => aps.program)
  schedules: AuditProgramSchedule[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}