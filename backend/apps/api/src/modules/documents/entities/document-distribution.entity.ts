import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Document } from './document.entity';
import { User } from '../../users/entities/user.entity';

@Entity('document_distributions')
export class DocumentDistribution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Document, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @Column({ type: 'uuid' })
  documentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'recipientId' })
  recipient: User;

  @Column({ type: 'uuid', nullable: true })
  recipientId: string;

  @Column()
  distributedVersion: number;

  @Column({ default: false })
  acknowledged: boolean;

  @Column({ nullable: true, type: 'timestamp' })
  acknowledgedAt: Date;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  distributedAt: Date;
}
