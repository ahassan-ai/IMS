import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ReviewInput } from './review-input.entity';
import { ReviewOutput } from './review-output.entity';

@Entity('management_reviews')
export class ManagementReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  reviewNumber: string;

  @Column()
  title: string;

  @Column({ type: 'date' })
  date: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'conductedById' })
  conductedBy: User;

  @Column({ type: 'uuid', nullable: true })
  conductedById: string;

  @Column({ type: 'text', nullable: true })
  attendees: string;

  @Column({ type: 'text', nullable: true })
  minutes: string;

  @Column({ nullable: true })
  period: string;

  @Column({ nullable: true })
  chairperson: string;

  @Column({ default: 'planned' })
  status: string;

  @Column({ type: 'date', nullable: true })
  nextReviewDate: Date | null;

  @OneToMany(() => ReviewInput, i => i.review)
  inputs: ReviewInput[];

  @OneToMany(() => ReviewOutput, o => o.review)
  outputs: ReviewOutput[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}