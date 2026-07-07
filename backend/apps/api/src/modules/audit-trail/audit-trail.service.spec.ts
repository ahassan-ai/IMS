import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { AuditTrailService } from './audit-trail.service';
import { AuditTrail } from './entities/audit-trail.entity';
import { BlockchainAnchor } from './entities/blockchain-anchor.entity';
import { SystemSettingsService } from '../system-settings/system-settings.service';

describe('AuditTrailService', () => {
  let service: AuditTrailService;
  let auditTrailRepository: jest.Mocked<Repository<AuditTrail>>;
  let blockchainAnchorRepository: jest.Mocked<Repository<BlockchainAnchor>>;
  let systemSettingsService: jest.Mocked<SystemSettingsService>;

  const mockAuditEntry = {
    id: 'audit-1',
    entityType: 'document',
    entityId: 'doc-1',
    action: 'created',
    changes: { name: 'Test Doc' },
    metadata: null,
    userId: 'user-1',
    userDisplayName: 'John Doe',
    ipAddress: '127.0.0.1',
    userAgent: 'Mozilla/5.0',
    user: null,
    createdAt: new Date(),
  } as unknown as AuditTrail;

  const mockAnchor = {
    id: 'anchor-1',
    auditTrailId: 'audit-1',
    hash: 'abc123def456',
    previousHash: 'genesis_hash',
    nonce: 0,
    blockchainTxId: 'tx_mock_123',
    blockchainNetwork: 'ims_private_ledger',
    blockchainBlockNumber: '42',
    isAnchored: true,
    confirmations: 1,
    anchoredAt: new Date(),
    auditTrail: mockAuditEntry,
    createdAt: new Date(),
  } as unknown as BlockchainAnchor;

  beforeEach(async () => {
    auditTrailRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as AuditTrail),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      delete: jest.fn().mockResolvedValue({ affected: 10, raw: {} }),
    } as unknown as jest.Mocked<Repository<AuditTrail>>;

    blockchainAnchorRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as BlockchainAnchor),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      count: jest.fn(),
    } as unknown as jest.Mocked<Repository<BlockchainAnchor>>;

    systemSettingsService = {
      getNumberValue: jest.fn(),
    } as unknown as jest.Mocked<SystemSettingsService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditTrailService,
        { provide: getRepositoryToken(AuditTrail), useValue: auditTrailRepository },
        { provide: getRepositoryToken(BlockchainAnchor), useValue: blockchainAnchorRepository },
        { provide: SystemSettingsService, useValue: systemSettingsService },
      ],
    }).compile();

    service = module.get<AuditTrailService>(AuditTrailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('log', () => {
    it('should create an audit trail entry', async () => {
      const params = {
        entityType: 'document',
        entityId: 'doc-1',
        action: 'created',
        changes: { name: 'Test Doc' },
        userId: 'user-1',
        userDisplayName: 'John Doe',
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
      };
      auditTrailRepository.save.mockResolvedValue(mockAuditEntry);

      const result = await service.log(params);

      expect(result.id).toBe('audit-1');
      expect(auditTrailRepository.save).toHaveBeenCalled();
    });

    it('should create blockchain anchor for sensitive entity types', async () => {
      const params = {
        entityType: 'document',
        entityId: 'doc-1',
        action: 'created',
      };
      auditTrailRepository.save.mockResolvedValue(mockAuditEntry);
      blockchainAnchorRepository.findOne.mockResolvedValue(null);
      blockchainAnchorRepository.save.mockResolvedValue(mockAnchor);

      const result = await service.log(params);

      expect(result.id).toBe('audit-1');
      expect(blockchainAnchorRepository.save).toHaveBeenCalled();
    });

    it('should skip blockchain anchoring for non-sensitive types', async () => {
      const params = {
        entityType: 'user',
        entityId: 'user-1',
        action: 'login',
      };
      auditTrailRepository.save.mockResolvedValue({ ...mockAuditEntry, entityType: 'user' } as AuditTrail);

      const result = await service.log(params);

      expect(result.entityType).toBe('user');
      expect(blockchainAnchorRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated audit trail entries', async () => {
      const entries = [mockAuditEntry];
      auditTrailRepository.findAndCount.mockResolvedValue([entries, 1]);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should apply filters when provided', async () => {
      auditTrailRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll({
        entityType: 'document',
        entityId: 'doc-1',
        action: 'created',
        userId: 'user-1',
        page: 1,
        limit: 20,
      });

      expect(auditTrailRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            entityType: 'document',
            entityId: 'doc-1',
            action: 'created',
            userId: 'user-1',
          }),
        }),
      );
    });

    it('should cap limit at 100', async () => {
      auditTrailRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll({ page: 1, limit: 500 });

      expect(auditTrailRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ take: 100 }),
      );
    });

    it('should return empty result when no entries', async () => {
      auditTrailRepository.findAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll({});

      expect(result.data).toHaveLength(0);
      expect(result.meta.total).toBe(0);
    });
  });

  describe('findByEntity', () => {
    it('should return paginated entries for an entity', async () => {
      const entries = [mockAuditEntry];
      auditTrailRepository.findAndCount.mockResolvedValue([entries, 1]);

      const result = await service.findByEntity('document', 'doc-1', 1, 50);

      expect(result.data).toHaveLength(1);
      expect(auditTrailRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { entityType: 'document', entityId: 'doc-1' },
          skip: 0,
          take: 50,
        }),
      );
    });
  });

  describe('getBlockchainAnchors', () => {
    it('should return paginated blockchain anchors', async () => {
      const anchors = [mockAnchor];
      blockchainAnchorRepository.findAndCount.mockResolvedValue([anchors, 1]);

      const result = await service.getBlockchainAnchors({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by isAnchored', async () => {
      blockchainAnchorRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.getBlockchainAnchors({ page: 1, limit: 20, isAnchored: true });

      expect(blockchainAnchorRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ isAnchored: true }),
        }),
      );
    });
  });

  describe('verifyAnchor', () => {
    it('should verify by auditTrailId', async () => {
      blockchainAnchorRepository.findOne.mockResolvedValue(mockAnchor);

      const result = await service.verifyAnchor({ auditTrailId: 'audit-1' });

      expect(result.valid).toBe(true);
      expect(result.anchor).toBeDefined();
      expect(result.details).toContain('Tx:');
    });

    it('should verify by hash', async () => {
      blockchainAnchorRepository.findOne.mockResolvedValue(mockAnchor);

      const result = await service.verifyAnchor({ hash: 'abc123def456' });

      expect(result.valid).toBe(true);
    });

    it('should return not found when no anchor by auditTrailId', async () => {
      blockchainAnchorRepository.findOne.mockResolvedValue(null);

      const result = await service.verifyAnchor({ auditTrailId: 'missing' });

      expect(result.valid).toBe(false);
      expect(result.details).toContain('No blockchain anchor found');
    });

    it('should return not found when no record by hash', async () => {
      blockchainAnchorRepository.findOne.mockResolvedValue(null);

      const result = await service.verifyAnchor({ hash: 'invalid' });

      expect(result.valid).toBe(false);
      expect(result.details).toContain('No record found with this hash');
    });

    it('should require auditTrailId or hash', async () => {
      const result = await service.verifyAnchor({});

      expect(result.valid).toBe(false);
      expect(result.details).toContain('Provide auditTrailId or hash');
    });
  });

  describe('getBlockchainInfo', () => {
    it('should return blockchain info', async () => {
      blockchainAnchorRepository.count.mockResolvedValueOnce(100);
      blockchainAnchorRepository.count.mockResolvedValueOnce(95);

      const result = await service.getBlockchainInfo();

      expect(result.totalAnchors).toBe(100);
      expect(result.anchoredCount).toBe(95);
      expect(result.pendingCount).toBe(5);
      expect(result.network).toBe('ims_private_ledger');
    });
  });

  describe('purgeOldEntries', () => {
    it('should delete entries older than retention days', async () => {
      systemSettingsService.getNumberValue.mockResolvedValue(730);

      const result = await service.purgeOldEntries();

      expect(result).toBe(10);
      expect(systemSettingsService.getNumberValue).toHaveBeenCalledWith('audit_log_retention_days');
      expect(auditTrailRepository.delete).toHaveBeenCalledWith(
        expect.objectContaining({ createdAt: expect.any(Object) }),
      );
    });

    it('should return 0 when no entries purged', async () => {
      systemSettingsService.getNumberValue.mockResolvedValue(730);
      auditTrailRepository.delete.mockResolvedValue({ affected: 0, raw: {} });

      const result = await service.purgeOldEntries();

      expect(result).toBe(0);
    });
  });
});
