import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export type BackupStatus = 'running' | 'completed' | 'failed';
export type BackupType = 'manual' | 'scheduled';
export type BackupSource = 'pg_dump' | 'typeorm';

@Entity('backup_records')
export class BackupRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  filename: string;

  @Column({ type: 'bigint', default: 0 })
  sizeBytes: number;

  @Column()
  filePath: string;

  @Column({ type: 'varchar', length: 64, default: 'pg_dump' })
  source: BackupSource;

  @Column({ type: 'varchar', length: 20, default: 'manual' })
  type: BackupType;

  @Column({ type: 'varchar', length: 20, default: 'running' })
  status: BackupStatus;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  checksum: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}
