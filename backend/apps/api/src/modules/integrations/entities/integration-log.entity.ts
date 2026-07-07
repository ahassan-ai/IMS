import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ErpConfiguration } from './erp-configuration.entity';

@Entity('integration_logs')
export class IntegrationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ErpConfiguration)
  @JoinColumn({ name: 'configId' })
  config: ErpConfiguration;

  @Column({ type: 'uuid' })
  configId: string;

  @Column()
  direction: string;

  @Column()
  endpoint: string;

  @Column({ type: 'json', nullable: true })
  payload: Record<string, unknown>;

  @Column({ type: 'json', nullable: true })
  response: Record<string, unknown>;

  @Column()
  status: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;
}