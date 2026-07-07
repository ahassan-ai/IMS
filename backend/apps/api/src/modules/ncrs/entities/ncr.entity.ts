import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { Finding } from '../../findings/entities/finding.entity';
import { Audit } from '../../audits/entities/audit.entity';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';
import { User } from '../../users/entities/user.entity';
import { CapaRecord } from '../../capa/entities/capa-record.entity';
import { NcrInvestigation } from './ncr-investigation.entity';
import { NcrVerification } from './ncr-verification.entity';
import { DigitalSignature } from '../../digital-signatures/entities/digital-signature.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('ncrs')
@Index(['status'])
@Index(['ncrNumber'])
@Index(['findingId'])
@Index(['auditId'])
@Index(['createdAt'])
export class Ncr extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  ncrNumber: string;

  @OneToOne(() => Finding, f => f.ncr, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'findingId' })
  finding: Finding;

  @Column({ type: 'uuid' })
  findingId: string;

  @ManyToOne(() => Audit, a => a.ncrs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @ManyToOne(() => IsoClause)
  @JoinColumn({ name: 'clauseId' })
  clause: IsoClause;

  @Column({ type: 'uuid' })
  clauseId: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  evidence: string;

  @Column()
  riskLevel: string;

  @Column({ type: 'text', nullable: true })
  rootCause: string;

  @Column({ nullable: true })
  rootCauseMethod: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsibleOwnerId' })
  responsibleOwner: User;

  @Column({ type: 'uuid', nullable: true })
  responsibleOwnerId: string;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ default: 'open' })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  openedDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  closedDate: Date;

  @Column({ default: false })
  electronicSignatureRequired: boolean;

  @OneToMany(() => DigitalSignature, ds => ds.ncr)
  signatures: DigitalSignature[];

  @OneToMany(() => NcrInvestigation, i => i.ncr)
  investigations: NcrInvestigation[];

  @OneToMany(() => NcrVerification, v => v.ncr)
  verifications: NcrVerification[];

  @OneToOne(() => CapaRecord, c => c.ncr)
  capa: CapaRecord;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}