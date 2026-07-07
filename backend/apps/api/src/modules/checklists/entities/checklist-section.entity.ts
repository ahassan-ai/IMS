import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ChecklistTemplate } from './checklist-template.entity';
import { ChecklistQuestion } from './checklist-question.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('checklist_sections')
export class ChecklistSection extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ChecklistTemplate, t => t.sections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'templateId' })
  template: ChecklistTemplate;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 0 })
  sortOrder: number;

  @OneToMany(() => ChecklistQuestion, q => q.section, { cascade: true })
  questions: ChecklistQuestion[];

  @CreateDateColumn()
  createdAt: Date;
}