import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Exclude } from 'class-transformer';
import { IsoStandard } from './iso-standard.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('iso_clauses')
export class IsoClause extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => IsoStandard)
  @JoinColumn({ name: 'standardId' })
  @Exclude()
  standard: IsoStandard;

  @Column({ type: 'uuid' })
  standardId: string;

  @Column()
  clauseNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'uuid', nullable: true })
  parentId: string;

  @ManyToOne(() => IsoClause, { nullable: true })
  @JoinColumn({ name: 'parentId' })
  parent: IsoClause;

  @OneToMany(() => IsoClause, c => c.parent)
  children: IsoClause[];

  @CreateDateColumn()
  createdAt: Date;
}