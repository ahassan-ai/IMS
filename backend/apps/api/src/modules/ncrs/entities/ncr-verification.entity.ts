import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Ncr } from './ncr.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ncr_verifications')
export class NcrVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Ncr, n => n.verifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ncrId' })
  ncr: Ncr;

  @Column({ type: 'uuid' })
  ncrId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'verifiedById' })
  verifiedBy: User;

  @Column({ type: 'uuid', nullable: true })
  verifiedById: string;

  @Column({ type: 'timestamp' })
  verificationDate: Date;

  @Column()
  result: string;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @CreateDateColumn()
  createdAt: Date;
}