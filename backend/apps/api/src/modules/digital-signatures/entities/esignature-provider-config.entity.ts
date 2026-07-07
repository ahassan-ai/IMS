import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('esignature_provider_configs')
export class EsignatureProviderConfig extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  provider: string;

  @Column({ type: 'text' })
  clientId: string;

  @Column({ type: 'text' })
  clientSecret: string;

  @Column({ type: 'text', nullable: true })
  integrationKey: string;

  @Column({ type: 'text', nullable: true })
  webhookSecret: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
