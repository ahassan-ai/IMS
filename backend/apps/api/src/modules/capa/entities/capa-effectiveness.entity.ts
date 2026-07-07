import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CapaRecord } from './capa-record.entity';
import { User } from '../../users/entities/user.entity';

@Entity('capa_effectiveness_evaluations')
export class CapaEffectivenessEvaluation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CapaRecord, c => c.evaluations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'capaId' })
  capa: CapaRecord;

  @Column({ type: 'uuid' })
  capaId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'evaluatorId' })
  evaluator: User;

  @Column({ type: 'uuid', nullable: true })
  evaluatorId: string;

  @Column({ type: 'timestamp' })
  evaluationDate: Date;

  @Column()
  rating: string;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @Column({ default: false })
  followUpRequired: boolean;

  @CreateDateColumn()
  createdAt: Date;
}