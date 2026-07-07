import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';

@Entity('audit_frequency_matrix')
export class AuditFrequencyMatrix {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Department, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @Column()
  riskLevel: string;

  @Column()
  processCriticality: string;

  @Column({ type: 'decimal', precision: 3, scale: 1, default: 5.0 })
  previousAuditScore: number;

  @Column({ default: 'low' })
  changeLevel: string;

  @Column()
  frequencyMonths: number;
}