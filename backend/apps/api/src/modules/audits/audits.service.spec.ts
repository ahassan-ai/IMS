import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AuditsService } from './audits.service';
import { Audit } from './entities/audit.entity';
import { AuditProgram } from '../audit-program/entities/audit-program.entity';
import { User } from '../users/entities/user.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('AuditsService', () => {
  let service: AuditsService;
  let auditRepository: jest.Mocked<Repository<Audit>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let clauseRepository: jest.Mocked<Repository<IsoClause>>;
  let dataSource: jest.Mocked<DataSource>;
  let auditTrailService: jest.Mocked<AuditTrailService>;

  const mockAudit = {
    id: 'audit-1',
    auditNumber: 'AUD-2026-0001',
    title: 'Test Audit',
    status: 'draft',
    auditType: 'internal',
    scope: 'All departments',
    startDate: new Date('2026-01-01'),
    endDate: new Date('2026-01-15'),
    createdById: 'user-1',
  } as unknown as Audit;

  const mockUser = { id: 'user-1', firstName: 'Test', lastName: 'User' } as User;

  beforeEach(async () => {
    const auditRepoMock = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      query: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as unknown as jest.Mocked<Repository<Audit>>;

    const userRepoMock = {
      findBy: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    const clauseRepoMock = {
      findBy: jest.fn(),
    } as unknown as jest.Mocked<Repository<IsoClause>>;

    const dataSourceMock = {
      createQueryRunner: jest.fn(),
    } as unknown as jest.Mocked<DataSource>;

    const auditTrailMock = {
      log: jest.fn(),
    } as unknown as jest.Mocked<AuditTrailService>;

    const notificationsMock = { create: jest.fn().mockResolvedValue({}) } as unknown as jest.Mocked<NotificationsService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditsService,
        { provide: getRepositoryToken(Audit), useValue: auditRepoMock },
        { provide: getRepositoryToken(User), useValue: userRepoMock },
        {       provide: getRepositoryToken(IsoClause), useValue: clauseRepoMock },
        { provide: getRepositoryToken(AuditProgram), useValue: { findOne: jest.fn() } },
        { provide: getRepositoryToken(Finding), useValue: { delete: jest.fn() } },
        { provide: getRepositoryToken(Ncr), useValue: { delete: jest.fn() } },
        { provide: DataSource, useValue: dataSourceMock },
        { provide: AuditTrailService, useValue: auditTrailMock },
        { provide: NotificationsService, useValue: notificationsMock },
      ],
    }).compile();

    service = module.get<AuditsService>(AuditsService);
    auditRepository = module.get(getRepositoryToken(Audit));
    userRepository = module.get(getRepositoryToken(User));
    clauseRepository = module.get(getRepositoryToken(IsoClause));
    dataSource = module.get(DataSource);
    auditTrailService = module.get(AuditTrailService);
  });

  describe('generateAuditNumber', () => {
    it('should generate AUD-{YEAR}-0001 for first audit', async () => {
      auditRepository.query.mockResolvedValue([]);
      const result = await service.generateAuditNumber();
      expect(result).toMatch(/^AUD-\d{4}-0001$/);
    });

    it('should increment sequence from last audit number', async () => {
      auditRepository.query.mockResolvedValue([{ auditNumber: 'AUD-2026-0005' }]);
      const result = await service.generateAuditNumber();
      expect(result).toBe('AUD-2026-0006');
    });
  });

  describe('create', () => {
    it('should create audit with generated number and audit trail', async () => {
      auditRepository.query.mockResolvedValue([]);
      auditRepository.create.mockReturnValue(mockAudit);
      auditRepository.save.mockResolvedValue(mockAudit);
      auditRepository.createQueryBuilder.mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      } as any);
      userRepository.findBy.mockResolvedValue([]);
      clauseRepository.findBy.mockResolvedValue([]);

      const result = await service.create(
        { title: 'Test Audit', auditType: 'internal', scope: 'All' } as any,
        'user-1',
      );

      expect(result.auditNumber).toMatch(/^AUD-\d{4}-\d{4}$/);
      expect(auditTrailService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'audit.created', entityType: 'audit' }),
      );
    });
  });

  describe('findOne', () => {
    it('should find audit by UUID', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);

      const result = await service.findOne('audit-1');
      expect(result).toEqual(mockAudit);
    });

    it('should throw NotFoundException for missing audit', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update audit and log changes', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);
      auditRepository.save.mockResolvedValue({ ...mockAudit, title: 'Updated' } as Audit);

      const result = await service.update('audit-1', { title: 'Updated' } as any, 'user-1');
      expect(auditTrailService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'audit.updated', changes: { title: 'Updated' } }),
      );
    });

    it('should reject update for completed audit', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ ...mockAudit, status: 'completed' } as Audit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);

      await expect(service.update('audit-1', { title: 'Updated' } as any, 'user-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete audit and log', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);
      auditRepository.update = jest.fn().mockResolvedValue({ affected: 1 } as any);

      await service.remove('audit-1', 'user-1');
      expect(auditRepository.update).toHaveBeenCalledWith('audit-1', {
        deletedAt: expect.any(Date),
        deletedBy: 'user-1',
      });
      expect(auditTrailService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'audit.deleted' }),
      );
    });

    it('should reject delete for completed audit', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue({ ...mockAudit, status: 'completed' } as Audit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);

      await expect(service.remove('audit-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateStatus', () => {
    it('should transition from draft to planned', async () => {
      const auditWithLead = { ...mockAudit, leadAuditorId: 'user-1', scheduledStart: new Date(), scheduledEnd: new Date(), clauses: [{ id: 'clause-1' }] } as unknown as Audit;
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(auditWithLead),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);
      auditRepository.save.mockResolvedValue({ ...auditWithLead, status: 'planned' } as Audit);

      const result = await service.updateStatus('audit-1', 'planned', 'user-1');
      expect(result.status).toBe('planned');
    });

    it('should reject invalid transition', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);

      await expect(service.updateStatus('audit-1', 'completed', 'user-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('duplicate', () => {
    it('should duplicate a draft audit', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAudit),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);
      auditRepository.query.mockResolvedValue([]);
      auditRepository.create.mockReturnValue(mockAudit);
      auditRepository.save.mockResolvedValue(mockAudit);

      const result = await service.duplicate('audit-1', 'user-1', 'Copy');
      expect(result).toBeDefined();
    });
  });

  describe('getStats', () => {
    it('should return audit statistics', async () => {
      const qb: any = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawMany: jest.fn()
          .mockResolvedValueOnce([
            { status: 'draft', count: '5' },
            { status: 'in_progress', count: '3' },
            { status: 'completed', count: '10' },
          ])
          .mockResolvedValueOnce([
            { auditType: 'internal', count: '12' },
            { auditType: 'external', count: '6' },
          ]),
        clone: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
      };
      auditRepository.createQueryBuilder.mockReturnValue(qb);
      auditRepository.count.mockResolvedValue(3);

      const stats = await service.getStats();
      expect(stats.total).toBe(18);
      expect(stats.byStatus.draft).toBe(5);
    });
  });
});
