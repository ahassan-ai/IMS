import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AdminBackupService } from './admin-backup.service';

@Injectable()
export class AdminBackupScheduleService {
  private readonly logger = new Logger(AdminBackupScheduleService.name);

  constructor(private readonly backupService: AdminBackupService) {}

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async scheduledBackup(): Promise<void> {
    this.logger.log('Running scheduled daily backup...');
    try {
      const config = await this.backupService.getScheduleConfig();
      if (!config.enabled) {
        this.logger.log('Scheduled backups are disabled — skipping');
        return;
      }
      const record = await this.backupService.createBackup('system', 'scheduled');
      this.logger.log(`Scheduled backup completed: ${record.filename} (${(record.sizeBytes / 1024 / 1024).toFixed(2)} MB)`);

      if (config.retention > 0) {
        const deleted = await this.backupService.cleanupOldBackups();
        if (deleted > 0) this.logger.log(`Cleaned up ${deleted} old backup(s)`);
      }
    } catch (err: unknown) {
      this.logger.error(`Scheduled backup failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
