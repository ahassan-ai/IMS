import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { AuditProgramDepartment } from './audit-program-department.entity';

@Entity('audit_criteria_types')
export class AuditCriteriaType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AuditProgramDepartment, apd => apd.criteriaTypes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programDepartmentId' })
  programDepartment: AuditProgramDepartment;

  @Column({ type: 'uuid' })
  programDepartmentId: string;

  @Column({ default: 'clause' })
  criteriaType: string;

  @Column({ type: 'uuid', nullable: true })
  criteriaId: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  criteriaName: string;

  @Column({ default: true })
  isRequired: boolean;
}
