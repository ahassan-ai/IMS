import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Asset } from './asset.entity';
import { User } from '../../users/entities/user.entity';
import { SoftDeleteMixin } from '../../../common/utils/soft-delete.mixin';

@Entity('calibration_records')
export class CalibrationRecord extends SoftDeleteMixin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Asset, a => a.calibrations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assetId' })
  asset: Asset;

  @Column({ type: 'uuid' })
  assetId: string;

  @Column({ unique: true })
  calibrationNumber: string;

  @Column({ type: 'date' })
  calibrationDate: Date;

  @Column({ type: 'date', nullable: true })
  nextCalibrationDate: Date;

  @Column({ nullable: true })
  calibratedBy: string;

  @Column({ nullable: true })
  certificateNumber: string;

  @Column({ default: 'pass' })
  result: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'uuid', nullable: true })
  performedById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
