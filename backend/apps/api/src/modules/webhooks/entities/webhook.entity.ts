import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('webhooks')
export class Webhook extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  url: string;

  @Column({ default: 'POST' })
  method: string;

  @Column({ nullable: true })
  secret: string;

  @Column({ type: 'simple-array' })
  events: string[];

  @Column({ type: 'simple-json', nullable: true })
  headers: Record<string, string>;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 3 })
  maxRetries: number;

  @Column({ type: 'int', default: 30000 })
  timeoutMs: number;

  @Column({ type: 'uuid', nullable: true })
  createdById: string;

  @Column({ nullable: true })
  lastTriggeredAt: Date;

  @Column({ nullable: true })
  lastSuccessAt: Date;

  @Column({ nullable: true })
  lastFailureAt: Date;

  @Column({ nullable: true })
  lastErrorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
