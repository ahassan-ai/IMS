import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ManagementReview } from './management-review.entity';
import { User } from '../../users/entities/user.entity';

@Entity('review_outputs')
export class ReviewOutput {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ManagementReview, r => r.outputs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reviewId' })
  review: ManagementReview;

  @Column({ type: 'uuid' })
  reviewId: string;

  @Column()
  outputType: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsiblePersonId' })
  responsiblePerson: User;

  @Column({ type: 'uuid', nullable: true })
  responsiblePersonId: string;

  @Column({ type: 'date', nullable: true })
  dueDate: Date | null;

  @Column({ default: 'open' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}