import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Ncr } from './ncr.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ncr_investigations')
export class NcrInvestigation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Ncr, n => n.investigations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ncrId' })
  ncr: Ncr;

  @Column({ type: 'uuid' })
  ncrId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'investigatorId' })
  investigator: User;

  @Column({ type: 'uuid', nullable: true })
  investigatorId: string;

  @Column({ type: 'text' })
  investigationDetails: string;

  @Column({ type: 'text', nullable: true })
  findings: string;

  @Column({ type: 'timestamp' })
  submittedDate: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approvedById' })
  approvedBy: User;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string;

  @CreateDateColumn()
  createdAt: Date;
}