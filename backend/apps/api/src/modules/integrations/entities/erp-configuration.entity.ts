import { Exclude } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('erp_configurations')
export class ErpConfiguration extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  systemName: string;

  @Column()
  baseUrl: string;

  @Exclude()
  @Column()
  apiKeyEncrypted: string;

  @Column({ type: 'varchar', nullable: true })
  syncFrequency: string | null;

  @Column({ type: 'timestamp', nullable: true })
  lastSyncAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
