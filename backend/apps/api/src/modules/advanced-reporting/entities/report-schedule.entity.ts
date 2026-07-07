import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ReportDefinition } from './report-definition.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('report_schedules')
export class ReportSchedule extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ReportDefinition, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportDefId' })
  reportDef: ReportDefinition;

  @Column({ type: 'uuid' })
  reportDefId: string;

  @Column()
  cron: string;

  @Column({ type: 'jsonb', default: [] })
  recipients: string[];

  @Column({ default: 'pdf' })
  format: string;

  @Column({ default: true })
  enabled: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastRunAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  nextRunAt: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
