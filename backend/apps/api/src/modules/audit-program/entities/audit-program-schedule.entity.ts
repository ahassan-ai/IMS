import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AuditProgram } from './audit-program.entity';
import { Department } from '../../departments/entities/department.entity';

@Entity('audit_program_schedules')
export class AuditProgramSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AuditProgram, ap => ap.schedules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programId' })
  program: AuditProgram;

  @Column({ type: 'uuid' })
  programId: string;

  @Column()
  month: number;

  @ManyToOne(() => Department, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @Column({ default: 'clause' })
  criteriaType: string;

  @Column({ type: 'uuid', nullable: true })
  criteriaId: string | null;

  @Column({ default: 'planned' })
  status: string;
}