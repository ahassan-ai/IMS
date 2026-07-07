import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ChecklistResponse } from './checklist-response.entity';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('checklist_evidence')
export class ChecklistEvidence extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ChecklistResponse, r => r.evidence, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'responseId' })
  response: ChecklistResponse;

  @Column({ type: 'uuid' })
  responseId: string;

  @Exclude()
  @Column()
  filePath: string;

  @Column()
  fileType: string;

  @Column({ nullable: true })
  fileSize: number;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy: User;

  @Column({ type: 'uuid', nullable: true })
  uploadedById: string;

  @CreateDateColumn()
  uploadedAt: Date;
}