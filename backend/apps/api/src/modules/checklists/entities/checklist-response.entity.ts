import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ChecklistQuestion } from './checklist-question.entity';
import { Audit } from '../../audits/entities/audit.entity';
import { User } from '../../users/entities/user.entity';
import { ChecklistEvidence } from './checklist-evidence.entity';

@Entity('checklist_responses')
export class ChecklistResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Audit, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @ManyToOne(() => ChecklistQuestion, q => q.responses)
  @JoinColumn({ name: 'questionId' })
  question: ChecklistQuestion;

  @Column({ type: 'uuid' })
  questionId: string;

  @Column()
  response: string;

  @Column({ type: 'varchar', nullable: true })
  compliance: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'auditorId' })
  auditor: User;

  @Column({ type: 'uuid', nullable: true })
  auditorId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'auditeeId' })
  auditee: User;

  @Column({ type: 'uuid', nullable: true })
  auditeeId: string;

  @Column({ type: 'timestamp' })
  responseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @OneToMany(() => ChecklistEvidence, e => e.response, { cascade: true })
  evidence: ChecklistEvidence[];

  @CreateDateColumn()
  createdAt: Date;
}