import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Risk } from './risk.entity';
import { User } from '../../users/entities/user.entity';

@Entity('risk_escalations')
export class RiskEscalation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Risk, r => r.escalations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'riskId' })
  risk: Risk;

  @Column({ type: 'uuid' })
  riskId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'escalatedById' })
  escalatedBy: User;

  @Column({ type: 'uuid', nullable: true })
  escalatedById: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'escalatedToId' })
  escalatedTo: User;

  @Column({ type: 'uuid', nullable: true })
  escalatedToId: string;

  @Column({ type: 'text' })
  reason: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  resolvedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}