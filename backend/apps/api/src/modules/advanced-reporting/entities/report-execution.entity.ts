import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ReportDefinition } from './report-definition.entity';
import { ReportSchedule } from './report-schedule.entity';

@Entity('report_executions')
export class ReportExecution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ReportDefinition, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reportDefId' })
  reportDef: ReportDefinition;

  @Column({ type: 'uuid', nullable: true })
  reportDefId: string;

  @ManyToOne(() => ReportSchedule, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'scheduleId' })
  schedule: ReportSchedule;

  @Column({ type: 'uuid', nullable: true })
  scheduleId: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ default: 'pdf' })
  format: string;

  @Column({ nullable: true })
  filePath: string;

  @Column({ nullable: true })
  fileSize: number;

  @Column({ type: 'text', nullable: true })
  error: string;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  requestedById: string;

  @CreateDateColumn()
  createdAt: Date;
}
