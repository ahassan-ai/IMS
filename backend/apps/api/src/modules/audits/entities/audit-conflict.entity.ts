import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Audit } from './audit.entity';

@Entity('audit_conflicts')
export class AuditConflict {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Audit, a => a.conflicts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @Column()
  conflictType: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ default: false })
  resolved: boolean;

  @CreateDateColumn()
  createdAt: Date;
}