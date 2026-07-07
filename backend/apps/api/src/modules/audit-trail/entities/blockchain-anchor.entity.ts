import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { AuditTrail } from './audit-trail.entity';

@Entity('blockchain_anchors')
@Index(['auditTrailId'], { unique: true })
@Index(['blockchainTxId'])
@Index(['anchoredAt'])
export class BlockchainAnchor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  auditTrailId: string;

  @ManyToOne(() => AuditTrail, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditTrailId' })
  auditTrail: AuditTrail;

  @Column({ type: 'text' })
  hash: string;

  @Column({ type: 'text' })
  previousHash: string;

  @Column({ type: 'int', default: 0 })
  nonce: number;

  @Column({ type: 'text', nullable: true })
  blockchainTxId: string;

  @Column({ type: 'text', nullable: true })
  blockchainNetwork: string;

  @Column({ type: 'text', nullable: true })
  blockchainBlockNumber: string;

  @Column({ type: 'text', nullable: true })
  blockchainBlockHash: string;

  @Column({ type: 'text', nullable: true })
  merkleRoot: string;

  @Column({ default: false })
  isAnchored: boolean;

  @Column({ type: 'int', default: 0 })
  confirmations: number;

  @Column({ type: 'timestamp', nullable: true })
  anchoredAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
