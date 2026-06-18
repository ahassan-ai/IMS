import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('attachments')
export class Attachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fileName: string;

  @Exclude()
  @Column()
  filePath: string;

  @Column()
  fileType: string;

  @Column({ nullable: true })
  fileSize: number;

  @Column()
  sourceType: string;

  @Column({ type: 'uuid' })
  sourceId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy: User;

  @Column({ type: 'uuid', nullable: true })
  uploadedById: string;

  @Column({ type: 'text', nullable: true })
  ocrText: string;

  @CreateDateColumn()
  createdAt: Date;
}