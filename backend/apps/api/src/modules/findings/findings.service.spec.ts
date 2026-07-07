import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { FindingsService } from './findings.service';
import { Finding } from './entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { Document } from '../documents/entities/document.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const mockUuid = '123e4567-e89b-12d3-a456-426614174000';
const mockUserId = 'user-1';

const mockAudit = { id: 'audit-1' } as Audit;
const mockClause = { id: 'clause-1' } as IsoClause;
const mockDepartment = { id: 'dept-1' } as Department;
const mockResponsibleUser = { id: 'resp-user-1' } as User;
const mockDocument = { id: 'doc-1' } as Document;

const mockFinding = {
  id: mockUuid,
  findingNumber: 'FND-2026-0001',
  description: 'Test finding',
  status: 'open',
  auditId: 'audit-1',
  audit: mockAudit,
  clauseId: 'clause-1',
  clause: mockClause,
  departmentId: 'dept-1',
  department: mockDepartment,
  responsibleUserId: 'resp-user-1',
  responsibleUser: mockResponsibleUser,
  createdById: mockUserId,
  dueDate: new Date('2026-07-15'),
  closedAt: null,
  closedById: null,
  ncr: null,
  document: null,
  signatures: [],
} as unknown as Finding;

describe('FindingsService', () => {
  let service: FindingsService;
  let findingRepository: jest.Mocked<Repository<Finding>>;
  let auditRepository: jest.Mocked<Repository<Audit>>;
  let clauseRepository: jest.Mocked<Repository<IsoClause>>;
  let departmentRepository: jest.Mocked<Repository<Department>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let documentRepository: jest.Mocked<Repository<Document>>;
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
        FindingsService,
        {
          provide: getRepositoryToken(Finding),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            createQueryBuilder: jest.fn(),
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
          provide: getRepositoryToken(Department),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(User),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(Document),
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

    service = module.get<FindingsService>(FindingsService);
    findingRepository = module.get(getRepositoryToken(Finding));
    auditRepository = module.get(getRepositoryToken(Audit));
    clauseRepository = module.get(getRepositoryToken(IsoClause));
    departmentRepository = module.get(getRepositoryToken(Department));
    userRepository = module.get(getRepositoryToken(User));
    documentRepository = module.get(getRepositoryToken(Document));
    dataSource = module.get(DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto = {
      auditId: 'audit-1',
      clauseId: 'clause-1',
      departmentId: 'dept-1',
      responsibleUserId: 'resp-user-1',
      description: 'Test finding',
      severity: 'major' as const,
      dueDate: '2026-07-15',
      documentId: 'doc-1',
    };

    it('should create a finding successfully', async () => {
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      userRepository.findOne.mockResolvedValue(mockResponsibleUser);
      documentRepository.findOne.mockResolvedValue(mockDocument);
      const qb = createMockQueryBuilder(null);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      findingRepository.create.mockReturnValue(mockFinding);
      findingRepository.save.mockResolvedValue(mockFinding);

      const result = await service.create(createDto, mockUserId);

      expect(auditRepository.findOne).toHaveBeenCalledWith({ where: { id: 'audit-1' } });
      expect(findingRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        description: 'Test finding',
        status: 'open',
        createdById: mockUserId,
      }));
      expect(result).toEqual(mockFinding);
    });

    it('should throw NotFoundException when audit not found', async () => {
      auditRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when clause not found', async () => {
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when department not found', async () => {
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      departmentRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when responsible user not found', async () => {
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      userRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when document not found', async () => {
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      userRepository.findOne.mockResolvedValue(mockResponsibleUser);
      documentRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should create a finding without document', async () => {
      const dtoNoDoc = { ...createDto, documentId: undefined };
      auditRepository.findOne.mockResolvedValue(mockAudit);
      clauseRepository.findOne.mockResolvedValue(mockClause);
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      userRepository.findOne.mockResolvedValue(mockResponsibleUser);
      const qb = createMockQueryBuilder(null);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      findingRepository.create.mockReturnValue(mockFinding);
      findingRepository.save.mockResolvedValue(mockFinding);

      const result = await service.create(dtoNoDoc as any, mockUserId);
      expect(result).toEqual(mockFinding);
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findAll({});

      expect(findingRepository.createQueryBuilder).toHaveBeenCalledWith('finding');
      expect(result).toEqual({
        data: [mockFinding],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1, mode: 'offset', hasNextPage: false, hasPreviousPage: false },
      });
    });

    it('should apply filters', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      await service.findAll({ status: 'open', page: 2, limit: 5 });

      expect(qb.andWhere).toHaveBeenCalledWith('finding.status = :status', { status: 'open' });
      expect(qb.skip).toHaveBeenCalledWith(5);
      expect(qb.take).toHaveBeenCalledWith(5);
    });
  });

  describe('findOne', () => {
    it('should find by UUID', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne(mockUuid);

      expect(qb.where).toHaveBeenCalledWith('finding.id = :id OR finding.findingNumber = :idText', { id: mockUuid, idText: mockUuid });
      expect(result).toEqual(mockFinding);
    });

    it('should find by findingNumber', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne('FND-2026-0001');

      expect(qb.where).toHaveBeenCalledWith('finding.findingNumber = :id', { id: 'FND-2026-0001' });
      expect(result).toEqual(mockFinding);
    });

    it('should throw NotFoundException when not found', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByAudit', () => {
    it('should return findings by audit ID', async () => {
      findingRepository.find.mockResolvedValue([mockFinding]);

      const result = await service.findByAudit('audit-1');

      expect(findingRepository.find).toHaveBeenCalledWith({
        where: { auditId: 'audit-1' },
        relations: { clause: true, department: true, responsibleUser: true, ncr: true, document: true },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockFinding]);
    });
  });

  describe('findByDepartment', () => {
    it('should return findings by department ID', async () => {
      findingRepository.find.mockResolvedValue([mockFinding]);

      const result = await service.findByDepartment('dept-1');

      expect(findingRepository.find).toHaveBeenCalledWith({
        where: { departmentId: 'dept-1' },
        relations: { audit: true, clause: true, responsibleUser: true, ncr: true, document: true },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockFinding]);
    });
  });

  describe('update', () => {
    it('should update a finding', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      findingRepository.save.mockResolvedValue({ ...mockFinding, description: 'Updated' } as Finding);

      const result = await service.update(mockUuid, { description: 'Updated' }, mockUserId);

      expect(result.description).toBe('Updated');
    });

    it('should throw BadRequestException when finding is not open', async () => {
      const qb = createMockQueryBuilder({ ...mockFinding, status: 'closed' });
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.update(mockUuid, { description: 'Updated' }, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when clauseId not found', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      clauseRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { clauseId: 'invalid' }, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when departmentId not found', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      departmentRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { departmentId: 'invalid' }, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when responsibleUserId not found', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { responsibleUserId: 'invalid' }, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when documentId not found', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      documentRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { documentId: 'invalid' }, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('close', () => {
    it('should close a finding', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      findingRepository.save.mockResolvedValue({ ...mockFinding, status: 'closed', closedAt: new Date(), closedById: mockUserId } as Finding);

      const result = await service.close(mockUuid, mockUserId);

      expect(result.status).toBe('closed');
      expect(result.closedById).toBe(mockUserId);
    });

    it('should throw ConflictException when already closed', async () => {
      const qb = createMockQueryBuilder({ ...mockFinding, status: 'closed' });
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.close(mockUuid, mockUserId)).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should soft-delete a finding', async () => {
      const qb = createMockQueryBuilder(mockFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);
      findingRepository.update = jest.fn().mockResolvedValue(undefined);

      await service.remove(mockUuid);

      expect(findingRepository.update).toHaveBeenCalledWith(mockUuid, {
        deletedAt: expect.any(Date),
        deletedBy: undefined,
      });
    });
  });

  describe('duplicate', () => {
    it('should duplicate a finding', async () => {
      findingRepository.findOne.mockResolvedValue(mockFinding);
      findingRepository.save.mockResolvedValue({ ...mockFinding, id: 'new-id' } as Finding);
      findingRepository.create.mockReturnValue({ ...mockFinding, id: 'new-id' });

      const result = await service.duplicate(mockUuid);

      expect(result).toBeDefined();
      expect(result.id).toBe('new-id');
    });
  });

  describe('generateFindingNumber', () => {
    it('should generate finding number starting from 1', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateFindingNumber();

      expect(result).toBe('FND-2026-0001');
    });

    it('should increment existing sequence', async () => {
      const lastFinding = { findingNumber: 'FND-2026-0005' } as Finding;
      const qb = createMockQueryBuilder(lastFinding);
      findingRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateFindingNumber();

      expect(result).toBe('FND-2026-0006');
    });
  });
});
