import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Auditor } from './auditor.entity';

@Entity('auditor_certifications')
export class AuditorCertification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Auditor, a => a.certifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auditorId' })
  auditor: Auditor;

  @Column({ type: 'uuid' })
  auditorId: string;

  @Column()
  certificationName: string;

  @Column()
  issuingBody: string;

  @Column({ type: 'date' })
  issueDate: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}