import { DeleteDateColumn, Column } from 'typeorm';

export class SoftDeleteMixin {
  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  @Column({ nullable: true })
  deletedBy?: string;
}
