import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { CapaRecord } from './capa-record.entity';
import { User } from '../../users/entities/user.entity';

@Entity('capa_actions')
export class CapaAction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CapaRecord, c => c.actions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'capaId' })
  capa: CapaRecord;

  @Column({ type: 'uuid' })
  capaId: string;

  @Column({ type: 'text' })
  description: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsibleUserId' })
  responsibleUser: User;

  @Column({ type: 'uuid', nullable: true })
  responsibleUserId: string;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ default: 'pending' })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}