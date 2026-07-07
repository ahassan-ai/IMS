import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('knowledge_articles')
@Index(['type', 'status'])
@Index(['category'])
@Index(['createdAt'])
export class KnowledgeArticle extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  articleNumber: string;

  @Column()
  title: string;

  @Column()
  type: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  sourceType: string;

  @Column({ type: 'uuid', nullable: true })
  sourceId: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ default: 'draft' })
  status: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column({ type: 'uuid', nullable: true })
  authorId: string;

  @ManyToOne(() => Department, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ nullable: true })
  standard: string;

  @Column({ nullable: true })
  clause: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}