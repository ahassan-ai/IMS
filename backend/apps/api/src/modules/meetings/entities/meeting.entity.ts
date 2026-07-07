import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { User } from '../../users/entities/user.entity';
import { MeetingMinute } from './meeting-minute.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('meetings')
export class Meeting extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  meetingNumber: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  meetingType: string;

  @ManyToOne(() => Department, { nullable: true })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'organizedById' })
  organizedBy: User;

  @Column({ type: 'uuid', nullable: true })
  organizedById: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time', nullable: true })
  startTime: string;

  @Column({ type: 'time', nullable: true })
  endTime: string;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  agenda: string;

  @Column({ type: 'jsonb', nullable: true })
  attendees: object;

  @Column({ default: 'scheduled' })
  status: string;

  @OneToMany(() => MeetingMinute, m => m.meeting, { cascade: true })
  minutes: MeetingMinute[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
