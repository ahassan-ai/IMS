import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, ManyToMany, JoinTable, OneToMany, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { Site } from '../../sites/entities/site.entity';
import { Role } from '../../roles/entities/role.entity';
import { Audit } from '../../audits/entities/audit.entity';
import { Finding } from '../../findings/entities/finding.entity';
import { Ncr } from '../../ncrs/entities/ncr.entity';
import { CapaRecord } from '../../capa/entities/capa-record.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('users')
export class User extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  jobTitle: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string | null;

  @ManyToOne(() => Site, { nullable: true })
  @JoinColumn({ name: 'siteId' })
  site: Site;

  @Column({ type: 'uuid', nullable: true })
  siteId: string | null;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  lastLogin: Date;

  @Column({ default: 0 })
  loginAttempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  lockedUntil: Date | null;

  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  smsNotifications: boolean;

  @Column({ default: true })
  whatsappNotifications: boolean;

  @Column({ default: true })
  auditReminders: boolean;

  @Column({ default: true })
  ncrAlerts: boolean;

  @Column({ default: true })
  capaUpdates: boolean;

  @Column({ default: true })
  documentApprovals: boolean;

  @Column({ type: 'varchar', nullable: true })
  resetTokenHash: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  resetTokenExpiresAt: Date | null;

  @ManyToMany(() => Role)
  @JoinTable({ name: 'user_roles' })
  roles: Role[];

  @OneToMany(() => Audit, a => a.createdBy)
  createdAudits: Audit[];

  @OneToMany(() => Finding, f => f.createdBy)
  createdFindings: Finding[];

  @OneToMany(() => Ncr, n => n.responsibleOwner)
  responsibleNcrs: Ncr[];

  @OneToMany(() => CapaRecord, c => c.responsiblePerson)
  responsibleCapas: CapaRecord[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}