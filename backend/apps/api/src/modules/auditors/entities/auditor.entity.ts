import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';
import { AuditorCertification } from './auditor-certification.entity';
import { AuditorCompetenceRecord } from './auditor-competence.entity';
import { AuditorTrainingRecord } from './auditor-training.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('auditors')
export class Auditor extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @Column()
  fullName: string;

  @Column()
  employeeId: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ nullable: true })
  position: string;

  @Column({ default: 'internal' })
  type: string;

  @Column({ default: 'active' })
  status: string;

  @Column({ nullable: true })
  qualificationLevel: string;

  @Column({ nullable: true })
  yearsExperience: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  auditCount: number;

  @Column({ nullable: true })
  lastAuditDate: Date;

  @OneToMany(() => AuditorCertification, c => c.auditor, { cascade: true })
  certifications: AuditorCertification[];

  @OneToMany(() => AuditorCompetenceRecord, c => c.auditor, { cascade: true })
  competenceRecords: AuditorCompetenceRecord[];

  @OneToMany(() => AuditorTrainingRecord, t => t.auditor, { cascade: true })
  trainingRecords: AuditorTrainingRecord[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}