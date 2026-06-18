import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('root_cause_analyses')
export class RootCauseAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sourceType: string;

  @Column({ type: 'uuid' })
  sourceId: string;

  @Column()
  method: string;

  @Column({ type: 'json' })
  analysisData: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  conclusion: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}