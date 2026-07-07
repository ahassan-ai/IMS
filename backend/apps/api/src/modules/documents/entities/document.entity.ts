import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { User } from '../../users/entities/user.entity';
import { DocumentVersion } from './document-version.entity';
import { DocumentAuditLink } from './document-audit-link.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('documents')
export class Document extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  documentNumber: string;

  @Column({ nullable: true })
  code: string;

  @Column()
  title: string;

  @Column()
  type: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column({ type: 'uuid', nullable: true })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  isoClauseId: string;

  @Column({ default: 1 })
  currentVersion: number;

  @Column({ default: 'draft' })
  status: string;

  @Column({ nullable: true, type: 'date' })
  issueDate: Date;

  @Column({ nullable: true, type: 'int' })
  pageCount: number;

  @Column({ nullable: true, type: 'date' })
  lastModifiedDate: Date;

  @Column({ nullable: true, type: 'simple-array' })
  keywords: string[];

  @Column({ nullable: true })
  format: string;

  @Column({ nullable: true })
  media: string;

  @Column({ nullable: true })
  language: string;

  @Column({ nullable: true })
  retentionPeriod: string;

  @OneToMany(() => DocumentVersion, v => v.document, { cascade: true })
  versions: DocumentVersion[];

  @OneToMany(() => DocumentAuditLink, l => l.document, { cascade: true })
  auditLinks: DocumentAuditLink[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}