import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ManagementReview } from './management-review.entity';

@Entity('review_inputs')
export class ReviewInput {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ManagementReview, r => r.inputs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reviewId' })
  review: ManagementReview;

  @Column({ type: 'uuid' })
  reviewId: string;

  @Column()
  inputType: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  sourceType: string;

  @Column({ type: 'uuid', nullable: true })
  sourceId: string;

  @Column({ type: 'text', nullable: true })
  dataSummary: string;

  @Column({ nullable: true })
  attachmentUrl: string;

  @CreateDateColumn()
  createdAt: Date;
}