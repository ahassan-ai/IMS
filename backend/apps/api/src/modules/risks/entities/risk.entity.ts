import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RiskEscalation } from './risk-escalation.entity';
import { RiskFindingLink } from './risk-finding-link.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('risks')
export class Risk extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  riskNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column()
  riskCategory: string;

  @Column({ nullable: true })
  sourceType: string;

  @Column({ type: 'uuid', nullable: true })
  sourceId: string;

  @Column()
  likelihood: string;

  @Column()
  impact: string;

  @Column()
  riskLevel: string;

  @Column({ nullable: true })
  treatmentStrategy: string;

  @Column({ nullable: true })
  residualLikelihood: string;

  @Column({ nullable: true })
  residualImpact: string;

  @Column({ nullable: true })
  residualRiskLevel: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ default: 'open' })
  status: string;

  @OneToMany(() => RiskEscalation, e => e.risk, { cascade: true })
  escalations: RiskEscalation[];

  @OneToMany(() => RiskFindingLink, l => l.risk, { cascade: true })
  findingLinks: RiskFindingLink[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}