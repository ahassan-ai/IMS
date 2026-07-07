import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { NcrsService } from './ncrs.service';
import { Ncr } from './entities/ncr.entity';
import { NcrInvestigation } from './entities/ncr-investigation.entity';
import { NcrVerification } from './entities/ncr-verification.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { User } from '../users/entities/user.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const mockUuid = '123e4567-e89b-12d3-a456-426614174000';

const mockFinding = { id: 'finding-1', status: 'open' } as Finding;
const mockAudit = { id: 'audit-1' } as Audit;
const mockClause = { id: 'clause-1' } as IsoClause;
const mockOwner = { id: 'owner-1' } as User;
const mockInvestigator = { id: 'investigator-1' } as User;
const mockVerifier = { id: 'verifier-1' } as User;

const mockNcr = {
  id: mockUuid,
  ncrNumber: 'NCR-2026-0001',
  description: 'Test NCR',
  status: 'open',
  findingId: 'finding-1',
  finding: mockFinding,
  auditId: 'audit-1',
  audit: mockAudit,
  clauseId: 'clause-1',
  clause: mockClause,
  responsibleOwnerId: 'owner-1',
  responsibleOwner: mockOwner,
  rootCause: null,
  openedDate: new Date('2026-06-28'),
  dueDate: new Date('2026-07-15'),
  closedDate: null,
  investigations: [],
  verifications: [],
  signatures: [],
} as unknown as Ncr;

const mockInvestigation = {
  id: 'inv-1',
  ncrId: mockUuid,
  investigatorId: 'investigator-1',
  investigationDetails: 'Investigation details',
  findings: 'Root cause found',
  submittedDate: new Date('2026-07-01'),
} as NcrInvestigation;

const mockVerification = {
  id: 'ver-1',
  ncrId: mockUuid,
  verifiedById: 'verifier-1',
  verificationDate: new Date('2026-07-10'),
  result: 'effective',
  comments: 'Verified',
} as NcrVerification;

describe('NcrsService', () => {
  let service: NcrsService;
  let ncrRepository: jest.Mocked<Repository<Ncr>>;
  let investigationRepository: jest.Mocked<Repository<NcrInvestigation>>;
  let verificationRepository: jest.Mocked<Repository<NcrVerification>>;
  let findingRepository: jest.Mocked<Repository<Finding>>;
  let auditRepository: jest.Mocked<Repository<Audit>>;
  let clauseRepository: jest.Mocked<Repository<IsoClause>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let dataSource: jest.Mocked<DataSource>;
  let queryRunner: any;

  const createMockQueryBuilder = (returnValue: any) => ({
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[returnValue], 1]),
    getOne: jest.fn().mockResolvedValue(returnValue),
    setLock: jest.fn().mockReturnThis(),
  });

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-06-28'));
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(async () => {
    queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        save: jest.fn(),
        delete: jest.fn(),
        remove: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NcrsService,
        {
          provide: getRepositoryToken(Ncr),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(NcrInvestigation),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            count: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(NcrVerification),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            count: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Finding),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Audit),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(IsoClause),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(User),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: DataSource,
          useValue: {
            createQueryRunner: jest.fn().mockReturnValue(queryRunner),
          },
        },
        {
          provide: AuditTrailService,
          useValue: { log: jest.fn().mockResolvedValue(undefined) },
        },
      ],
    }).compile();

    service = module.get<NcrsService>(NcrsService);
    ncrRepository = module.get(getRepositoryToken(Ncr));
    investigationRepository = module.get(getRepositoryToken(NcrInvestigation));
    verificationRepository = module.get(getRepositoryToken(NcrVerification));
    findingRepository = module.get(getRepositoryToken(Finding));
    auditRepository = module.get(getRepositoryToken(Audit));
    clauseRepository = module.get(getRepositoryToken(IsoClause));
    userRepository = module.get(getRepositoryToken(User));
    dataSource = module.get(DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto = {
      findingId: 'finding-1',
      auditId: 'audit-1',
      clauseId: 'clause-1',
      responsibleOwnerId: 'owner-1',
      description: 'Test NCR',
      evidence: 'Some evidence',
      riskLevel: 'high' as const,
      dueDate: '2026-07-15',
    };

    it('should create an NCR successfully', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      ncrRepository.findOne.mockResolvedValue(null);
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      userRepository.findOne.mockResolvedValue(mockOwner);
      const qb = createMockQueryBuilder(null);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      queryRunner.manager.create = jest.fn().mockReturnValue(mockNcr);
      queryRunner.manager.save = jest.fn().mockResolvedValue(mockNcr);

      const result = await service.create(createDto);

      expect(findingRepository.findOne).toHaveBeenCalledWith({ where: { id: 'finding-1' } });
      expect(queryRunner.manager.create).toHaveBeenCalledWith(Ncr, expect.objectContaining({
        description: 'Test NCR',
        status: 'open',
      }));
      expect(queryRunner.manager.save).toHaveBeenCalledTimes(2);
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(result).toEqual(mockNcr);
    });

    it('should throw NotFoundException when finding not found', async () => {
      findingRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when NCR already exists for finding', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException when audit not found', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      ncrRepository.findOne.mockResolvedValue(null);
      auditRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when clause not found', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      ncrRepository.findOne.mockResolvedValue(null);
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when owner not found', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      ncrRepository.findOne.mockResolvedValue(null);
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      userRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findAll({});

      expect(ncrRepository.createQueryBuilder).toHaveBeenCalledWith('ncr');
      expect(result).toEqual({
        data: [mockNcr],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1, mode: 'offset', hasNextPage: false, hasPreviousPage: false },
      });
    });

    it('should apply filters', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await service.findAll({ status: 'open', page: 1, limit: 20 });

      expect(qb.andWhere).toHaveBeenCalledWith('ncr.status = :status', { status: 'open' });
      expect(qb.take).toHaveBeenCalledWith(20);
    });
  });

  describe('findOne', () => {
    it('should find by UUID', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne(mockUuid);

      expect(qb.where).toHaveBeenCalledWith('ncr.id = :id OR ncr.ncrNumber = :idText', { id: mockUuid, idText: mockUuid });
      expect(result).toEqual(mockNcr);
    });

    it('should find by ncrNumber', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne('NCR-2026-0001');

      expect(qb.where).toHaveBeenCalledWith('ncr.ncrNumber = :id', { id: 'NCR-2026-0001' });
      expect(result).toEqual(mockNcr);
    });

    it('should throw NotFoundException when not found', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an NCR', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      ncrRepository.save.mockResolvedValue({ ...mockNcr, description: 'Updated' } as Ncr);

      const result = await service.update(mockUuid, { description: 'Updated' });

      expect(result.description).toBe('Updated');
    });

    it('should throw BadRequestException when NCR is not open', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'investigation' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.update(mockUuid, { description: 'Updated' })).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when clauseId not found', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      clauseRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { clauseId: 'invalid' })).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when responsibleOwnerId not found', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { responsibleOwnerId: 'invalid' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should transition from open to investigation', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      ncrRepository.save.mockResolvedValue({ ...mockNcr, status: 'investigation' } as Ncr);

      const result = await service.updateStatus(mockUuid, 'investigation', 'user-1');

      expect(result.status).toBe('investigation');
    });

    it('should throw BadRequestException for invalid transition', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.updateStatus(mockUuid, 'closure', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when starting investigation without owner', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, responsibleOwnerId: null });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.updateStatus(mockUuid, 'investigation', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when moving to corrective_action without investigations', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      investigationRepository.count.mockResolvedValue(0);

      await expect(service.updateStatus(mockUuid, 'corrective_action', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when moving to verification without root cause', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.updateStatus(mockUuid, 'verification', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when closing without verifications', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, rootCause: 'Root cause found' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      verificationRepository.count.mockResolvedValue(0);

      await expect(service.updateStatus(mockUuid, 'closure', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should set closedDate when closing', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'verification', rootCause: 'Root cause found' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      verificationRepository.count.mockResolvedValue(1);
      ncrRepository.save.mockResolvedValue({ ...mockNcr, status: 'closure', closedDate: new Date() } as Ncr);

      const result = await service.updateStatus(mockUuid, 'closure', 'user-1');

      expect(result.status).toBe('closure');
      expect(result.closedDate).toBeDefined();
    });
  });

  describe('addInvestigation', () => {
    const investDto = {
      investigatorId: 'investigator-1',
      investigationDetails: 'Investigation details',
      findings: 'Root cause found',
      submittedDate: '2026-07-01',
      approvedById: 'user-1',
    };

    it('should add an investigation to NCR', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'investigation' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(mockInvestigator);
      investigationRepository.create.mockReturnValue(mockInvestigation);
      investigationRepository.save.mockResolvedValue(mockInvestigation);

      const result = await service.addInvestigation(mockUuid, investDto, 'user-1');

      expect(investigationRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        ncrId: mockUuid,
        investigatorId: 'investigator-1',
      }));
      expect(result).toEqual(mockInvestigation);
    });

    it('should throw BadRequestException when NCR is not in investigation status', async () => {
      const qb = createMockQueryBuilder({ id: 'test', status: 'open' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(mockInvestigator);

      await expect(service.addInvestigation(mockUuid, investDto, 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when investigator not found', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'investigation' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.addInvestigation(mockUuid, investDto, 'user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('addVerification', () => {
    const verifyDto = {
      verifiedById: 'verifier-1',
      verificationDate: '2026-07-10',
      result: 'effective' as const,
      comments: 'Verified',
    };

    it('should add a verification to NCR', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'verification' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(mockVerifier);
      verificationRepository.create.mockReturnValue(mockVerification);
      verificationRepository.save.mockResolvedValue(mockVerification);

      const result = await service.addVerification(mockUuid, verifyDto, 'user-1');

      expect(verificationRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        ncrId: mockUuid,
        verifiedById: 'verifier-1',
      }));
      expect(result).toEqual(mockVerification);
    });

    it('should throw BadRequestException when NCR is not in verification status', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.addVerification(mockUuid, verifyDto, 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when verifier not found', async () => {
      const qb = createMockQueryBuilder({ ...mockNcr, status: 'verification' });
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.addVerification(mockUuid, verifyDto, 'user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft-delete an NCR', async () => {
      const qb = createMockQueryBuilder(mockNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);
      ncrRepository.update = jest.fn().mockResolvedValue(undefined);

      await service.remove(mockUuid);

      expect(ncrRepository.update).toHaveBeenCalledWith(mockUuid, {
        deletedAt: expect.any(Date),
        deletedBy: undefined,
      });
    });
  });

  describe('duplicate', () => {
    it('should duplicate an NCR', async () => {
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      ncrRepository.save.mockResolvedValue({ ...mockNcr, id: 'new-id' } as Ncr);
      ncrRepository.create.mockReturnValue({ ...mockNcr, id: 'new-id' });

      const result = await service.duplicate(mockUuid);

      expect(result).toBeDefined();
      expect(result.id).toBe('new-id');
    });
  });

  describe('generateNcrNumber', () => {
    it('should generate NCR number starting from 1', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateNcrNumber();

      expect(result).toBe('NCR-2026-0001');
    });

    it('should increment existing sequence', async () => {
      const lastNcr = { ncrNumber: 'NCR-2026-0005' } as Ncr;
      const qb = createMockQueryBuilder(lastNcr);
      ncrRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateNcrNumber();

      expect(result).toBe('NCR-2026-0006');
    });
  });
});
