import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AdminBackupController } from './admin-backup.controller';
import { AdminBackupService } from './admin-backup.service';
import { AdminBackupScheduleService } from './admin-backup-schedule.service';
import { BackupRecord } from './entities/backup-record.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BackupRecord]),
    ScheduleModule.forRoot(),
    AuditTrailModule,
  ],
  controllers: [AdminBackupController],
  providers: [AdminBackupService, AdminBackupScheduleService],
  exports: [AdminBackupService],
})
export class AdminBackupModule {}
