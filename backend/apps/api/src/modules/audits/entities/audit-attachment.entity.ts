import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Audit } from './audit.entity';

@Entity('audit_attachments')
export class AuditAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Audit, a => a.attachments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditId' })
  audit: Audit;

  @Column({ type: 'uuid' })
  auditId: string;

  @Column()
  fileName: string;

  @Column()
  category: string;

  @Column({ type: 'uuid', nullable: true })
  uploadedById: string;

  @Column({ nullable: true })
  uploadedByName: string;

  @Column({ nullable: true })
  fileSize: string;

  @Column({ nullable: true })
  mimeType: string;

  @Exclude()
  @Column({ nullable: true })
  filePath: string;

  @CreateDateColumn()
  createdAt: Date;
}