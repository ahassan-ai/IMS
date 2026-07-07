import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('consent_records')
export class ConsentRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  dataSubjectId: string;

  @Column()
  dataSubjectEmail: string;

  @Column({ nullable: true })
  dataSubjectName: string;

  @Column()
  consentType: string;

  @Column({ type: 'text' })
  consentText: string;

  @Column({ default: false })
  isGranted: boolean;

  @Column({ type: 'timestamp', nullable: true })
  grantedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  revokedAt: Date;

  @Column({ type: 'text', nullable: true })
  ipAddress: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ type: 'text', nullable: true })
  proofDocument: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
