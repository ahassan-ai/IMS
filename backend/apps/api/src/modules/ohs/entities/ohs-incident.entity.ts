import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { User } from '../../users/entities/user.entity';
import { OhsIncidentInvestigation } from './ohs-incident-investigation.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('ohs_incidents')
export class OhsIncident extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  incidentNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'date' })
  incidentDate: Date;

  @Column()
  incidentType: string;

  @Column({ nullable: true })
  severity: string;

  @Column({ nullable: true })
  location: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reportedById' })
  reportedBy: User;

  @Column({ type: 'uuid', nullable: true })
  reportedById: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ type: 'text', nullable: true })
  immediateActions: string;

  @Column({ default: 'reported' })
  status: string;

  @OneToMany(() => OhsIncidentInvestigation, i => i.incident, { cascade: true })
  investigations: OhsIncidentInvestigation[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
