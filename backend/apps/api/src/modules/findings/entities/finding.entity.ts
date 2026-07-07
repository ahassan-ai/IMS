import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { Audit } from '../../audits/entities/audit.entity';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';
import { Department } from '../../departments/entities/department.entity';
import { User } from '../../users/entities/user.entity';
import { Document } from '../../documents/entities/document.entity';
import { Ncr } from '../../ncrs/entities/ncr.entity';
import { DigitalSignature } from '../../digital-signatures/entities/digital-signature.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('findings')
@Index(['status'])
@Index(['severity'])
@Index(['findingNumber'])
@Index(['auditId'])
@Index(['createdAt'])
export class Finding extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  findingNumber: string;

  @ManyToOne(() => Audit, a => a.findings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @Column({ type: 'uuid', nullable: true })
  checklistResponseId: string;

  @ManyToOne(() => IsoClause)
  @JoinColumn({ name: 'clauseId' })
  clause: IsoClause;

  @Column({ type: 'uuid' })
  clauseId: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  evidence: string;

  @ManyToOne(() => Document)
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @Column({ type: 'uuid', nullable: true })
  documentId: string;

  @Column()
  severity: string;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid' })
  departmentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsibleUserId' })
  responsibleUser: User;

  @Column({ type: 'uuid', nullable: true })
  responsibleUserId: string;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ default: 'open' })
  status: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @Column({ type: 'timestamp', nullable: true })
  closedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  closedById: string;

  @Column({ default: false })
  electronicSignatureRequired: boolean;

  @OneToMany(() => DigitalSignature, ds => ds.finding)
  signatures: DigitalSignature[];

  @OneToOne(() => Ncr, n => n.finding)
  ncr: Ncr;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}