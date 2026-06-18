import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notification_templates')
export class NotificationTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column()
  subjectTemplate: string;

  @Column({ type: 'text' })
  bodyTemplate: string;

  @Column()
  channel: string;

  @CreateDateColumn()
  createdAt: Date;
}
