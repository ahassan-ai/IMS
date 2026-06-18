import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, ManyToMany, JoinTable, JoinColumn, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';
import { Site } from '../../sites/entities/site.entity';
import { Project } from '../../projects/entities/project.entity';
import { AuditProgram } from '../../audit-program/entities/audit-program.entity';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';
import { AuditAgenda } from './audit-agenda.entity';
import { AuditRisk } from './audit-risk.entity';
import { AuditFollowUp } from './audit-follow-up.entity';
import { AuditActivityLog } from './audit-activity-log.entity';
import { AuditAttachment } from './audit-attachment.entity';
import { AuditCalendarEvent } from './audit-calendar-event.entity';
import { Finding } from '../../findings/entities/finding.entity';
import { Ncr } from '../../ncrs/entities/ncr.entity';

@Entity('audits')
@Index(['status'])
@Index(['auditNumber'])
@Index(['startDate', 'endDate'])
@Index(['createdAt'])
export class Audit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  auditNumber: string;

  @ManyToOne(() => AuditProgram, { nullable: true })
  @JoinColumn({ name: 'programId' })
  program: AuditProgram;

  @Column({ type: 'uuid', nullable: true })
  programId: string;

  @Column()
  auditType: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  scope: string;

  @Column({ type: 'text', nullable: true })
  objectives: string;

  @Column({ type: 'text', nullable: true })
  criteria: string;

  @Column({ default: 'draft' })
  status: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ nullable: true })
  processId: string;

  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column({ type: 'uuid', nullable: true })
  projectId: string;

  @ManyToOne(() => Site, { nullable: true })
  @JoinColumn({ name: 'siteId' })
  site: Site;

  @Column({ type: 'uuid', nullable: true })
  siteId: string;

  @Column({ type: 'date', nullable: true })
  startDate: Date | null;

  @Column({ type: 'date', nullable: true })
  endDate: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  scheduledStart: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  scheduledEnd: Date | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'leadAuditorId' })
  leadAuditor: User;

  @Column({ type: 'uuid', nullable: true })
  leadAuditorId: string;

  @Column({ default: false })
  isRecurring: boolean;

  @Column({ nullable: true })
  recurrenceRule: string;

  @Column({ type: 'uuid', nullable: true })
  parentAuditId: string;

  @Column({ nullable: true })
  riskLevel: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedById' })
  approvedBy: User;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string;

  @ManyToMany(() => User)
  @JoinTable({ name: 'audit_auditors' })
  auditors: User[];

  @ManyToMany(() => User)
  @JoinTable({ name: 'audit_auditees' })
  auditees: User[];

  @ManyToMany(() => IsoClause)
  @JoinTable({ name: 'audit_iso_clauses' })
  clauses: IsoClause[];

  @OneToMany(() => AuditAgenda, a => a.audit)
  agendas: AuditAgenda[];

  @OneToMany(() => AuditRisk, ar => ar.audit)
  risks: AuditRisk[];

  @OneToMany(() => AuditCalendarEvent, ace => ace.audit)
  calendarEvents: AuditCalendarEvent[];

  @OneToMany(() => AuditFollowUp, afu => afu.audit)
  followUps: AuditFollowUp[];

  @OneToMany(() => AuditActivityLog, aal => aal.audit)
  activityLogs: AuditActivityLog[];

  @OneToMany(() => AuditAttachment, aa => aa.audit)
  attachments: AuditAttachment[];

  @OneToMany(() => Finding, f => f.audit)
  findings: Finding[];

  @OneToMany(() => Ncr, n => n.audit)
  ncrs: Ncr[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}