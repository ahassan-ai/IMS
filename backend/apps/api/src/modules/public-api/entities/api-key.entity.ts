import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('api_keys')
export class ApiKey extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  key: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 100 })
  rateLimitPerMinute: number;

  @Column({ type: 'simple-array', nullable: true })
  allowedIpAddresses: string[];

  @Column({ type: 'simple-array', nullable: true })
  allowedEndpoints: string[];

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ nullable: true })
  lastUsedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
