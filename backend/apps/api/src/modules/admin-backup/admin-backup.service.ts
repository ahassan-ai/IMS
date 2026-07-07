import { Injectable, Logger, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository, DataSource } from 'typeorm';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs/promises';
import { createReadStream, createWriteStream, existsSync, mkdirSync } from 'fs';
import * as crypto from 'crypto';
import { BackupRecord, BackupStatus, BackupType } from './entities/backup-record.entity';
import { BackupFilterDto } from './dto/backup-filter.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class AdminBackupService {
  private readonly logger = new Logger(AdminBackupService.name);
  private backupDir: string;
  private retentionDays: number;

  constructor(
    @InjectRepository(BackupRecord)
    private backupRepo: Repository<BackupRecord>,
    private configService: ConfigService,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {
    this.backupDir = this.configService.get<string>('BACKUP_DIR', './backups');
    this.retentionDays = this.configService.get<number>('BACKUP_RETENTION_DAYS', 30);
    if (!existsSync(this.backupDir)) {
      mkdirSync(this.backupDir, { recursive: true });
    }
  }

  private get dbConfig() {
    return {
      host: this.configService.get('DB_HOST', 'localhost'),
      port: this.configService.get<number>('DB_PORT', 5432),
      username: this.configService.get('DB_USERNAME', 'postgres'),
      password: this.configService.get('DB_PASSWORD'),
      database: this.configService.get('DB_DATABASE', 'ims_db'),
    };
  }

  async createBackup(userId: string, type: BackupType = 'manual'): Promise<BackupRecord> {
    const db = this.dbConfig;
    if (!db.password) throw new BadRequestException('DB_PASSWORD is not configured');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `ims_db_backup_${timestamp}.sql`;
    const filePath = path.join(this.backupDir, filename);

    const record = this.backupRepo.create({
      filename,
      filePath,
      type,
      status: 'running',
      source: 'pg_dump',
      createdById: userId,
    });
    const saved = await this.backupRepo.save(record);

    try {
      await this.runPgDump(db, filePath);
      const stats = await fs.stat(filePath);
      const checksum = await this.computeChecksum(filePath);

      saved.status = 'completed';
      saved.sizeBytes = stats.size;
      saved.checksum = checksum;
      await this.backupRepo.save(saved);

      this.logger.log(`Backup completed: ${filename} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
      await this.auditTrailService.log({
        entityType: 'backup',
        entityId: saved.id,
        action: 'backup.created',
        metadata: { fileName: filename, fileSize: stats.size },
        userId,
      });
      return saved;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      saved.status = 'failed';
      saved.errorMessage = message;
      await this.backupRepo.save(saved);
      this.logger.error(`Backup failed: ${message}`);
      throw new InternalServerErrorException(`Backup failed: ${message}`);
    }
  }

  private runPgDump(db: { host: string; port: number; username: string; password: string; database: string }, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const env = { ...process.env, PGPASSWORD: db.password };
      const args = [
        `--host=${db.host}`,
        `--port=${db.port}`,
        `--username=${db.username}`,
        `--no-password`,
        `--format=custom`,
        `--verbose`,
        db.database,
      ];
      const dump = spawn('pg_dump', args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
      const chunks: Buffer[] = [];

      const outStream = createWriteStream(filePath);
      dump.stdout.pipe(outStream);

      dump.stderr.on('data', (data: Buffer) => chunks.push(data));

      dump.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          const stderr = Buffer.concat(chunks).toString();
          reject(new Error(stderr || `pg_dump exited with code ${code}`));
        }
      });

      dump.on('error', (err) => reject(new Error(`Failed to spawn pg_dump: ${err.message}`)));
    });
  }

  private computeChecksum(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = createReadStream(filePath);
      stream.on('data', (chunk: string | Buffer) => hash.update(Buffer.from(chunk)));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  async restore(id: string, userId?: string): Promise<void> {
    const record = await this.backupRepo.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Backup record ${id} not found`);
    if (record.status !== 'completed') throw new BadRequestException('Only completed backups can be restored');

    const filePath = record.filePath;
    if (!existsSync(filePath)) throw new NotFoundException(`Backup file not found at ${filePath}`);

    if (record.checksum) {
      const actualChecksum = await this.computeChecksum(filePath);
      if (actualChecksum !== record.checksum) {
        throw new BadRequestException('Backup file checksum mismatch — file may be corrupted');
      }
    }

    const db = this.dbConfig;
    const env = { ...process.env, PGPASSWORD: db.password };

    await new Promise<void>((resolve, reject) => {
      const args = [
        `--host=${db.host}`,
        `--port=${db.port}`,
        `--username=${db.username}`,
        `--no-password`,
        `--dbname=${db.database}`,
      ];
      const restore = spawn('pg_restore', [...args, '--clean', '--if-exists', filePath], { env, stdio: ['ignore', 'pipe', 'pipe'] });
      const chunks: Buffer[] = [];

      restore.stderr.on('data', (data: Buffer) => chunks.push(data));

      restore.on('close', (code) => {
        if (code === 0) {
          this.logger.warn(`Database restored from backup: ${record.filename}`);
          resolve();
        } else {
          const stderr = Buffer.concat(chunks).toString();
          reject(new Error(stderr || `pg_restore exited with code ${code}`));
        }
      });

      restore.on('error', (err) => reject(new Error(`Failed to spawn pg_restore: ${err.message}`)));
    });

    await this.auditTrailService.log({
      entityType: 'backup',
      entityId: id,
      action: 'backup.restored',
      metadata: { backupId: id },
      userId,
    });
  }

  async findAll(filter: BackupFilterDto): Promise<{ data: BackupRecord[]; total: number; page: number; limit: number }> {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const qb = this.backupRepo.createQueryBuilder('b')
      .leftJoinAndSelect('b.createdBy', 'u')
      .orderBy('b.createdAt', 'DESC');

    if (filter.type) qb.andWhere('b.type = :type', { type: filter.type });
    if (filter.status) qb.andWhere('b.status = :status', { status: filter.status });

    const total = await qb.getCount();
    const data = await qb.skip((page - 1) * limit).take(limit).getMany();

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<BackupRecord> {
    const record = await this.backupRepo.findOne({ where: { id }, relations: { createdBy: true } });
    if (!record) throw new NotFoundException(`Backup record ${id} not found`);
    return record;
  }

  getBackupStream(id: string): Promise<{ stream: NodeJS.ReadableStream; filename: string; size: number }> {
    return new Promise(async (resolve, reject) => {
      try {
        const record = await this.findOne(id);
        if (record.status !== 'completed') throw new BadRequestException('Backup is not available for download');
        if (!existsSync(record.filePath)) throw new NotFoundException(`Backup file not found at ${record.filePath}`);

        const stat = await fs.stat(record.filePath);
        resolve({
          stream: createReadStream(record.filePath),
          filename: record.filename,
          size: stat.size,
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  async delete(id: string, userId?: string): Promise<void> {
    const record = await this.findOne(id);
    try {
      if (existsSync(record.filePath)) {
        await fs.unlink(record.filePath);
      }
    } catch (err: unknown) {
      this.logger.warn(`Could not delete file ${record.filePath}: ${err instanceof Error ? err.message : String(err)}`);
    }
    await this.backupRepo.remove(record);
    await this.auditTrailService.log({
      entityType: 'backup',
      entityId: id,
      action: 'backup.deleted',
      userId,
    });
  }

  async cleanupOldBackups(): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - this.retentionDays);

    const oldRecords = await this.backupRepo.find({
      where: { status: 'completed' },
    });

    let deleted = 0;
    for (const record of oldRecords) {
      if (record.createdAt < cutoff) {
        try {
          if (existsSync(record.filePath)) await fs.unlink(record.filePath);
        } catch { }
        await this.backupRepo.remove(record);
        deleted++;
      }
    }

    if (deleted > 0) this.logger.log(`Cleaned up ${deleted} old backup(s) older than ${this.retentionDays} days`);
    return deleted;
  }

  async getScheduleConfig(): Promise<{ enabled: boolean; cron: string; retention: number }> {
    const repo = this.dataSource.getRepository('system_settings');
    const enabled = await repo.findOne({ where: { key: 'backup_schedule_enabled' } });
    const cron = await repo.findOne({ where: { key: 'backup_schedule_cron' } });
    const retention = await repo.findOne({ where: { key: 'backup_schedule_retention' } });
    return {
      enabled: enabled?.value === 'true' || false,
      cron: cron?.value || '0 2 * * *',
      retention: retention ? parseInt(retention.value, 10) : 10,
    };
  }

  async updateScheduleConfig(config: { enabled: boolean; cron?: string; retention?: number }, userId?: string): Promise<void> {
    const repo = this.dataSource.getRepository('system_settings');
    const upsert = async (key: string, value: string) => {
      const existing = await repo.findOne({ where: { key } });
      if (existing) {
        existing.value = value;
        await repo.save(existing);
      } else {
        await repo.save(repo.create({ key, value, type: 'string', description: `Backup schedule: ${key}` }));
      }
    };
    await upsert('backup_schedule_enabled', String(config.enabled));
    if (config.cron) await upsert('backup_schedule_cron', config.cron);
    if (config.retention) await upsert('backup_schedule_retention', String(config.retention));
    await this.auditTrailService.log({
      entityType: 'backup_schedule',
      entityId: 'schedule_config',
      action: 'backup_schedule.updated',
      metadata: { ...config },
      userId,
    });
  }
}
