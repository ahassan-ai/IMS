import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Risk } from './risk.entity';
import { Finding } from '../../findings/entities/finding.entity';

@Entity('risk_finding_links')
export class RiskFindingLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Risk, r => r.findingLinks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'riskId' })
  risk: Risk;

  @Column({ type: 'uuid' })
  riskId: string;

  @ManyToOne(() => Finding)
  @JoinColumn({ name: 'findingId' })
  finding: Finding;

  @Column({ type: 'uuid' })
  findingId: string;
}