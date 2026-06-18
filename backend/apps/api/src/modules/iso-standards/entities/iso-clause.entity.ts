import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsoStandard } from './iso-standard.entity';

@Entity('iso_clauses')
export class IsoClause {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => IsoStandard)
  @JoinColumn({ name: 'standardId' })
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