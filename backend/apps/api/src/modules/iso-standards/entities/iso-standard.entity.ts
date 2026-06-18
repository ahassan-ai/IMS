import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { IsoClause } from './iso-clause.entity';

@Entity('iso_standards')
export class IsoStandard {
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

  @OneToMany(() => IsoClause, c => c.standard)
  clauses: IsoClause[];

  @CreateDateColumn()
  createdAt: Date;
}
