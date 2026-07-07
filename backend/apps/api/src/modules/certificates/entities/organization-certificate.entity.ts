import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsoStandard } from '../../iso-standards/entities/iso-standard.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

export type CertificateStatus = 'active' | 'expired' | 'suspended' | 'withdrawn';

@Entity('organization_certificates')
export class OrganizationCertificate extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  certificateNumber: string;

  @Column()
  issuingBody: string;

  @Column({ type: 'date' })
  issueDate: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date | null;

  @Column({ type: 'text', nullable: true })
  scope: string;

  @Column({ type: 'varchar', default: 'active' })
  status: CertificateStatus;

  @Column({ nullable: true })
  attachmentUrl: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => IsoStandard, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'standardId' })
  standard: IsoStandard;

  @Column({ type: 'uuid', nullable: true })
  standardId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
