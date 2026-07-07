import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsoStandard } from '../../iso-standards/entities/iso-standard.entity';
import { Department } from '../../departments/entities/department.entity';
import { ChecklistSection } from './checklist-section.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('checklist_templates')
export class ChecklistTemplate extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => IsoStandard, { nullable: true })
  @JoinColumn({ name: 'standardId' })
  standard: IsoStandard;

  @Column({ type: 'uuid', nullable: true })
  standardId: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ default: 1 })
  version: number;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ChecklistSection, s => s.template, { cascade: true })
  sections: ChecklistSection[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}