import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Document } from './document.entity';

@Entity('document_audit_links')
export class DocumentAuditLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Document, d => d.auditLinks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @Column({ type: 'uuid' })
  documentId: string;

  @Column()
  sourceType: string;

  @Column({ type: 'uuid' })
  sourceId: string;

  @CreateDateColumn()
  createdAt: Date;
}