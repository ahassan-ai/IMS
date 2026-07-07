import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OhsIncident } from './ohs-incident.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ohs_incident_investigations')
export class OhsIncidentInvestigation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => OhsIncident, i => i.investigations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'incidentId' })
  incident: OhsIncident;

  @Column({ type: 'uuid' })
  incidentId: string;

  @Column({ type: 'date' })
  investigationDate: Date;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'investigatorId' })
  investigator: User;

  @Column({ type: 'uuid', nullable: true })
  investigatorId: string;

  @Column({ type: 'text', nullable: true })
  rootCause: string;

  @Column({ type: 'text', nullable: true })
  findings: string;

  @Column({ type: 'text', nullable: true })
  recommendations: string;

  @Column({ default: 'open' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
