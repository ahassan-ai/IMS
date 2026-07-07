import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Finding } from '../../findings/entities/finding.entity';
import { Ncr } from '../../ncrs/entities/ncr.entity';
import { CapaRecord } from '../../capa/entities/capa-record.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('digital_signatures')
export class DigitalSignature extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid', nullable: true })
  userId: string;

  @Column()
  sourceType: string;

  @Column({ type: 'uuid' })
  sourceId: string;

  @Column({ type: 'text' })
  signatureData: string;

  @Column()
  signatureType: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ type: 'timestamp' })
  signedAt: Date;

  @ManyToOne(() => Finding, { nullable: true })
  @JoinColumn({ name: 'findingId' })
  finding: Finding;

  @Column({ type: 'uuid', nullable: true })
  findingId: string;

  @ManyToOne(() => Ncr, { nullable: true })
  @JoinColumn({ name: 'ncrId' })
  ncr: Ncr;

  @Column({ type: 'uuid', nullable: true })
  ncrId: string;

  @ManyToOne(() => CapaRecord, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'capaId' })
  capa: CapaRecord;

  @Column({ type: 'uuid', nullable: true })
  capaId: string;

  @CreateDateColumn()
  createdAt: Date;
}