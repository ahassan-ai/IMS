import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Auditor } from './auditor.entity';

@Entity('auditor_training_records')
export class AuditorTrainingRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Auditor, a => a.trainingRecords, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditorId' })
  auditor: Auditor;

  @Column({ type: 'uuid' })
  auditorId: string;

  @Column()
  trainingName: string;

  @Column()
  provider: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date | null;

  @Column({ nullable: true })
  certificateUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}