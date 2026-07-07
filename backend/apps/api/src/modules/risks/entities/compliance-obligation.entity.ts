import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('compliance_obligations')
export class ComplianceObligation extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  obligationNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ nullable: true })
  regulatoryBody: string;

  @ManyToOne(() => IsoClause)
  @JoinColumn({ name: 'clauseId' })
  clause: IsoClause;

  @Column({ type: 'uuid' })
  clauseId: string;

  @Column({ nullable: true })
  complianceStatus: string;

  @Column({ nullable: true })
  evidenceUrl: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ type: 'date', nullable: true })
  dueDate: Date | null;

  @Column({ default: 'active' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}