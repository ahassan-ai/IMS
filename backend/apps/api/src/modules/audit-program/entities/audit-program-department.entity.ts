import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AuditProgram } from './audit-program.entity';
import { Department } from '../../departments/entities/department.entity';

@Entity('audit_program_departments')
export class AuditProgramDepartment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AuditProgram, ap => ap.programDepartments)
  @JoinColumn({ name: 'programId' })
  program: AuditProgram;

  @Column({ type: 'uuid' })
  programId: string;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @Column({ default: 1 })
  riskRanking: number;

  @Column()
  auditFrequency: number;

  @Column({ type: 'date', nullable: true })
  lastAuditDate: Date | null;

  @Column({ type: 'date', nullable: true })
  nextAuditDate: Date | null;
}