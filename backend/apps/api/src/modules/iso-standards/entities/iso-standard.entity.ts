import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { IsoClause } from './iso-clause.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('iso_standards')
export class IsoStandard extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  code: string;

  @Column()
  version: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: 'draft' })
  status: string;

  @OneToMany(() => IsoClause, c => c.standard)
  clauses: IsoClause[];

  @CreateDateColumn()
  createdAt: Date;
}
