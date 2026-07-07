import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { AuditProgram } from './audit-program.entity';
import { Department } from '../../departments/entities/department.entity';
import { AuditCriteriaType } from './audit-criteria-type.entity';

@Entity('audit_program_departments')
export class AuditProgramDepartment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AuditProgram, ap => ap.programDepartments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programId' })
  program: AuditProgram;

  @Column({ type: 'uuid' })
  programId: string;

  @ManyToOne(() => Department, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @Column({ default: 1 })
  riskRanking: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 5.0 })
  riskScore: number;

  @Column({ default: 'medium' })
  processImportance: string;

  @Column({ default: 'none' })
  previousAuditResult: string;

  @Column({ type: 'int', default: 0 })
  lastFindingCount: number;

  @Column({ type: 'int', default: 0 })
  lastNcrCount: number;

  @Column({ type: 'text', nullable: true })
  changesDescription: string;

  @Column({ default: 'clause' })
  criteriaType: string;

  @Column()
  auditFrequency: number;

  @Column({ type: 'date', nullable: true })
  lastAuditDate: Date | null;

  @Column({ type: 'date', nullable: true })
  nextAuditDate: Date | null;

  @OneToMany(() => AuditCriteriaType, ct => ct.programDepartment, { cascade: true })
  criteriaTypes: AuditCriteriaType[];
}