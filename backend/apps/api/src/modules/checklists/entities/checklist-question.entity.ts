import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ChecklistSection } from './checklist-section.entity';
import { IsoClause } from '../../iso-standards/entities/iso-clause.entity';
import { ChecklistResponse } from './checklist-response.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('checklist_questions')
export class ChecklistQuestion extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ChecklistSection, s => s.questions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sectionId' })
  section: ChecklistSection;

  @Column({ type: 'uuid' })
  sectionId: string;

  @ManyToOne(() => IsoClause, { nullable: true })
  @JoinColumn({ name: 'clauseId' })
  clause: IsoClause;

  @Column({ type: 'uuid', nullable: true })
  clauseId: string;

  @Column({ type: 'text' })
  questionText: string;

  @Column({ type: 'text', nullable: true })
  guidanceText: string;

  @Column({ default: 'conformity' })
  responseType: string;

  @Column({ default: 'yes_no' })
  questionType: string;

  @Column({ default: false })
  evidenceRequired: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @OneToMany(() => ChecklistResponse, r => r.question)
  responses: ChecklistResponse[];

  @CreateDateColumn()
  createdAt: Date;
}