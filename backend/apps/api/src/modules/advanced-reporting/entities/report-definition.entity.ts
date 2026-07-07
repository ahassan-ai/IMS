import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('report_definitions')
export class ReportDefinition extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  entityType: string;

  @Column({ type: 'jsonb', default: [] })
  fields: { key: string; label: string; sortable?: boolean; width?: number }[];

  @Column({ type: 'jsonb', default: [] })
  filters: { field: string; operator: string; value: string }[];

  @Column({ nullable: true })
  groupBy: string;

  @Column({ nullable: true })
  sortBy: string;

  @Column({ default: 'DESC' })
  sortOrder: 'ASC' | 'DESC';

  @Column({ type: 'jsonb', nullable: true })
  chartConfig: { type?: string; xField?: string; yField?: string; title?: string };

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
