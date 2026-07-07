import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { Ncr } from '../../ncrs/entities/ncr.entity';
import { User } from '../../users/entities/user.entity';
import { CapaAction } from './capa-action.entity';
import { CapaEffectivenessEvaluation } from './capa-effectiveness.entity';
import { DigitalSignature } from '../../digital-signatures/entities/digital-signature.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('capa_records')
@Index(['status'])
@Index(['ncrId'])
@Index(['capaNumber'])
@Index(['createdAt'])
export class CapaRecord extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  capaNumber: string;

  @OneToOne(() => Ncr, n => n.capa, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ncrId' })
  ncr: Ncr;

  @Column({ type: 'uuid' })
  ncrId: string;

  @Column()
  type: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  rootCauseMethod: string;

  @Column({ type: 'text', nullable: true })
  rootCauseDescription: string;

  @Column({ type: 'text', nullable: true })
  actionPlan: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsiblePersonId' })
  responsiblePerson: User;

  @Column({ type: 'uuid', nullable: true })
  responsiblePersonId: string;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ default: 'identified' })
  status: string;

  @Column({ nullable: true })
  effectivenessRating: string;

  @Column({ default: false })
  electronicSignatureRequired: boolean;

  @OneToMany(() => DigitalSignature, ds => ds.capa)
  signatures: DigitalSignature[];

  @OneToMany(() => CapaAction, a => a.capa)
  actions: CapaAction[];

  @OneToMany(() => CapaEffectivenessEvaluation, e => e.capa)
  evaluations: CapaEffectivenessEvaluation[];

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @Column({ type: 'timestamp', nullable: true })
  closedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}