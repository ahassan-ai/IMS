import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository, DataSource } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminBackupService } from './admin-backup.service';
import { BackupRecord } from './entities/backup-record.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('AdminBackupService', () => {
  let service: AdminBackupService;
  let backupRepo: jest.Mocked<Repository<BackupRecord>>;
  let dataSource: jest.Mocked<DataSource>;

  const mockRecord = {
    id: 'backup-1',
    filename: 'ims_db_backup_test.sql',
    filePath: '/tmp/backups/ims_db_backup_test.sql',
    status: 'completed',
    sizeBytes: 1024,
    checksum: 'abc123',
    type: 'manual',
    source: 'pg_dump',
    createdById: 'user-1',
    createdAt: new Date(),
  } as unknown as BackupRecord;

  const auditTrailMock = { log: jest.fn().mockResolvedValue(undefined) };

  let systemSettingsRepoMock: { findOne: jest.Mock; create: jest.Mock; save: jest.Mock };

  beforeEach(async () => {
    systemSettingsRepoMock = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockResolvedValue(undefined),
    };

    const repoMock = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as BackupRecord),
      save: jest.fn().mockImplementation((entity) => Promise.resolve({ id: 'backup-1', ...entity } as BackupRecord)),
      remove: jest.fn().mockResolvedValue(undefined),
      createQueryBuilder: jest.fn(),
    };

    const dataSourceMock = {
      getRepository: jest.fn().mockReturnValue(systemSettingsRepoMock),
    } as unknown as jest.Mocked<DataSource>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminBackupService,
        { provide: getRepositoryToken(BackupRecord), useValue: repoMock },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('test-value') } },
        { provide: DataSource, useValue: dataSourceMock },
        { provide: AuditTrailService, useValue: auditTrailMock },
      ],
    }).compile();

    service = module.get<AdminBackupService>(AdminBackupService);
    backupRepo = module.get(getRepositoryToken(BackupRecord));
    dataSource = module.get(DataSource);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createBackup', () => {
    it('should throw if DB_PASSWORD is not configured', async () => {
      jest.spyOn(service as any, 'dbConfig', 'get').mockReturnValue({ password: undefined });
      await expect(service.createBackup('user-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('restore', () => {
    it('should throw NotFoundException for missing backup', async () => {
      backupRepo.findOne.mockResolvedValue(null);
      await expect(service.restore('missing')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for non-completed backup', async () => {
      backupRepo.findOne.mockResolvedValue({ ...mockRecord, status: 'failed' } as BackupRecord);
      await expect(service.restore('backup-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const qbMock = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockRecord]),
      };
      backupRepo.createQueryBuilder.mockReturnValue(qbMock as any);

      const result = await service.findAll({ page: 1, limit: 20 });
      expect(result.total).toBe(1);
      expect(result.data).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('should return a backup record', async () => {
      backupRepo.findOne.mockResolvedValue(mockRecord);
      const result = await service.findOne('backup-1');
      expect(result.id).toBe('backup-1');
    });

    it('should throw NotFoundException for missing record', async () => {
      backupRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('should delete a backup record and log audit', async () => {
      backupRepo.findOne.mockResolvedValue(mockRecord);
      await service.delete('backup-1', 'user-1');
      expect(backupRepo.remove).toHaveBeenCalled();
      expect(auditTrailMock.log).toHaveBeenCalledWith(expect.objectContaining({
        entityType: 'backup',
        entityId: 'backup-1',
        action: 'backup.deleted',
        userId: 'user-1',
      }));
    });
  });

  describe('getScheduleConfig', () => {
    it('should return default config when no settings exist', async () => {
      const result = await service.getScheduleConfig();
      expect(result.enabled).toBe(false);
      expect(result.cron).toBe('0 2 * * *');
      expect(result.retention).toBe(10);
    });
  });

  describe('updateScheduleConfig', () => {
    it('should update config and log audit', async () => {
      await service.updateScheduleConfig({ enabled: true, cron: '0 3 * * *', retention: 7 }, 'user-1');
      expect(systemSettingsRepoMock.save).toHaveBeenCalled();
      expect(auditTrailMock.log).toHaveBeenCalledWith(expect.objectContaining({
        entityType: 'backup_schedule',
        entityId: 'schedule_config',
        action: 'backup_schedule.updated',
        userId: 'user-1',
      }));
    });
  });
});
