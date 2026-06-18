import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AuditProgram } from './audit-program.entity';
import { Department } from '../../departments/entities/department.entity';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';

@Entity('audit_program_schedules')
export class AuditProgramSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AuditProgram, ap => ap.schedules)
  @JoinColumn({ name: 'programId' })
  program: AuditProgram;

  @Column({ type: 'uuid' })
  programId: string;

  @Column()
  month: number;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @ManyToOne(() => IsoClause)
  @JoinColumn({ name: 'clauseId' })
  clause: IsoClause;

  @Column({ type: 'uuid' })
  clauseId: string;

  @Column({ default: 'planned' })
  status: string;
}