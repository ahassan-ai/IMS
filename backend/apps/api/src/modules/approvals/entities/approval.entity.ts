import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DigitalSignature } from '../../digital-signatures/entities/digital-signature.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('approvals')
export class Approval extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  approvalType: string;

  @Column()
  sourceType: string;

  @Column({ type: 'uuid' })
  sourceId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'requestedById' })
  requestedBy: User;

  @Column({ type: 'uuid', nullable: true })
  requestedById: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedById' })
  approvedBy: User;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'text', nullable: true })
  comments: string | null;

  @Column({ type: 'uuid', nullable: true })
  signatureId: string;

  @ManyToOne(() => DigitalSignature, { nullable: true })
  @JoinColumn({ name: 'signatureId' })
  signature: DigitalSignature;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}