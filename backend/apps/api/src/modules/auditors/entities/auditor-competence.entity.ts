import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Auditor } from './auditor.entity';
import { User } from '../../users/entities/user.entity';

@Entity('auditor_competence_records')
export class AuditorCompetenceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Auditor, a => a.competenceRecords, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditorId' })
  auditor: Auditor;

  @Column({ type: 'uuid' })
  auditorId: string;

  @Column()
  competenceArea: string;

  @Column()
  proficiencyLevel: string;

  @Column({ type: 'date' })
  lastAssessedDate: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assessorId' })
  assessor: User;

  @Column({ type: 'uuid', nullable: true })
  assessorId: string;

  @CreateDateColumn()
  createdAt: Date;
}