import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { CapaService } from './capa.service';
import { CapaRecord } from './entities/capa-record.entity';
import { CapaAction } from './entities/capa-action.entity';
import { CapaEffectivenessEvaluation } from './entities/capa-effectiveness.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { User } from '../users/entities/user.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';

const mockUuid = '123e4567-e89b-12d3-a456-426614174000';
const mockUserId = 'user-1';

const mockNcr = { id: 'ncr-1', status: 'open' } as Ncr;
const mockResponsiblePerson = { id: 'resp-1' } as User;
const mockEvaluator = { id: 'eval-1' } as User;

const mockCapa = {
  id: mockUuid,
  capaNumber: 'CAPA-2026-0001',
  title: 'Test CAPA',
  description: 'Test description',
  status: 'identified',
  ncrId: 'ncr-1',
  ncr: mockNcr,
  responsiblePersonId: 'resp-1',
  responsiblePerson: mockResponsiblePerson,
  createdById: mockUserId,
  createdBy: { id: mockUserId } as User,
  dueDate: new Date('2026-07-01'),
  rootCauseDescription: null,
  closedAt: null,
  effectivenessRating: null,
  actions: [],
  evaluations: [],
  signatures: [],
} as unknown as CapaRecord;

const mockAction = {
  id: 'action-1',
  capaId: mockUuid,
  description: 'Test action',
  responsibleUserId: 'user-2',
  dueDate: new Date('2026-07-15'),
} as CapaAction;

const mockEvaluation = {
  id: 'eval-1',
  capaId: mockUuid,
  evaluatorId: 'eval-1',
  rating: 'effective',
  comments: 'Effective',
  evaluationDate: new Date('2026-07-10'),
  followUpRequired: false,
} as unknown as CapaEffectivenessEvaluation;

describe('CapaService', () => {
  let service: CapaService;
  let capaRepository: jest.Mocked<Repository<CapaRecord>>;
  let actionRepository: jest.Mocked<Repository<CapaAction>>;
  let evaluationRepository: jest.Mocked<Repository<CapaEffectivenessEvaluation>>;
  let ncrRepository: jest.Mocked<Repository<Ncr>>;
  let userRepository: jest.Mocked<Repository<User>>;
  let dataSource: jest.Mocked<DataSource>;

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

  let queryRunner: any;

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
        CapaService,
        {
          provide: getRepositoryToken(CapaRecord),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(CapaAction),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            count: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(CapaEffectivenessEvaluation),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            count: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Ncr),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: AuditTrailService,
          useValue: {
            log: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: DataSource,
          useValue: {
            createQueryRunner: jest.fn().mockReturnValue(queryRunner),
          },
        },
      ],
    }).compile();

    service = module.get<CapaService>(CapaService);
    capaRepository = module.get(getRepositoryToken(CapaRecord));
    actionRepository = module.get(getRepositoryToken(CapaAction));
    evaluationRepository = module.get(getRepositoryToken(CapaEffectivenessEvaluation));
    ncrRepository = module.get(getRepositoryToken(Ncr));
    userRepository = module.get(getRepositoryToken(User));
    dataSource = module.get(DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto = {
      ncrId: 'ncr-1',
      responsiblePersonId: 'resp-1',
      title: 'Test CAPA',
      description: 'Test description',
      type: 'corrective' as const,
      priority: 'high' as const,
      source: 'audit' as const,
      dueDate: '2026-07-01',
    };

    it('should create a CAPA record successfully', async () => {
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      capaRepository.findOne.mockResolvedValue(null);
      userRepository.findOne.mockResolvedValue(mockResponsiblePerson);
      const qb = createMockQueryBuilder(null);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      capaRepository.create.mockReturnValue(mockCapa);
      queryRunner.manager.save.mockResolvedValue(mockCapa);

      const result = await service.create(createDto, mockUserId);

      expect(ncrRepository.findOne).toHaveBeenCalledWith({ where: { id: 'ncr-1' } });
      expect(capaRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Test CAPA',
        status: 'identified',
        createdById: mockUserId,
      }));
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(result).toEqual(mockCapa);
    });

    it('should throw NotFoundException when NCR not found', async () => {
      ncrRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when NCR has wrong status', async () => {
      ncrRepository.findOne.mockResolvedValue({ ...mockNcr, status: 'closed' });

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException when CAPA already exists for NCR', async () => {
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      capaRepository.findOne.mockResolvedValue(mockCapa);

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException when responsible person not found', async () => {
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      capaRepository.findOne.mockResolvedValue(null);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createDto, mockUserId)).rejects.toThrow(NotFoundException);
    });

    it('should rollback transaction on error', async () => {
      ncrRepository.findOne.mockResolvedValue(mockNcr);
      capaRepository.findOne.mockResolvedValue(null);
      userRepository.findOne.mockResolvedValue(mockResponsiblePerson);
      const qb = createMockQueryBuilder(null);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      capaRepository.create.mockReturnValue(mockCapa);
      queryRunner.manager.save.mockRejectedValue(new Error('DB error'));

      await expect(service.create(createDto, mockUserId)).rejects.toThrow('DB error');
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(queryRunner.release).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findAll({});

      expect(capaRepository.createQueryBuilder).toHaveBeenCalledWith('capa');
      expect(result).toEqual({
        data: [mockCapa],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1, mode: 'offset', hasNextPage: false, hasPreviousPage: false },
      });
    });

    it('should apply filters', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await service.findAll({ status: 'identified', page: 2, limit: 5 });

      expect(qb.andWhere).toHaveBeenCalledWith('capa.status = :status', { status: 'identified' });
      expect(qb.skip).toHaveBeenCalledWith(5);
      expect(qb.take).toHaveBeenCalledWith(5);
    });
  });

  describe('findOne', () => {
    it('should find by UUID', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne(mockUuid);

      expect(qb.where).toHaveBeenCalledWith('capa.id = :id OR capa.capaNumber = :idText', { id: mockUuid, idText: mockUuid });
      expect(result).toEqual(mockCapa);
    });

    it('should find by capaNumber', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await service.findOne('CAPA-2026-0001');

      expect(qb.where).toHaveBeenCalledWith('capa.capaNumber = :id', { id: 'CAPA-2026-0001' });
      expect(result).toEqual(mockCapa);
    });

    it('should throw NotFoundException when not found', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a CAPA record', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      capaRepository.save.mockResolvedValue({ ...mockCapa, title: 'Updated' } as CapaRecord);

      const result = await service.update(mockUuid, { title: 'Updated' }, mockUserId);

      expect(result.title).toBe('Updated');
    });

    it('should throw BadRequestException when CAPA is closed', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, status: 'closed' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.update(mockUuid, { title: 'Updated' }, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when responsiblePersonId not found', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockUuid, { responsiblePersonId: 'invalid' }, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should transition to investigation', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      capaRepository.save.mockResolvedValue({ ...mockCapa, status: 'investigation' } as CapaRecord);

      const result = await service.updateStatus(mockUuid, 'investigation', mockUserId);

      expect(result.status).toBe('investigation');
    });

    it('should throw BadRequestException for invalid transition', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.updateStatus(mockUuid, 'closed', mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when transitioning to action_planned without root cause', async () => {
      const capaNoRootCause = { ...mockCapa, description: undefined, rootCauseDescription: undefined };
      const qb = createMockQueryBuilder(capaNoRootCause);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.updateStatus(mockUuid, 'action_planned', mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when transitioning to verification without actions', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, rootCauseDescription: 'Root cause found' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      actionRepository.count.mockResolvedValue(0);

      await expect(service.updateStatus(mockUuid, 'verification', mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when closing without evaluations', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, rootCauseDescription: 'Root cause found' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      actionRepository.count.mockResolvedValue(1);
      evaluationRepository.count.mockResolvedValue(0);

      await expect(service.updateStatus(mockUuid, 'closed', mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should set closedAt when closing', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, status: 'verification', rootCauseDescription: 'Root cause found' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      actionRepository.count.mockResolvedValue(1);
      evaluationRepository.count.mockResolvedValue(1);
      capaRepository.save.mockResolvedValue({ ...mockCapa, status: 'closed', closedAt: new Date() } as CapaRecord);

      const result = await service.updateStatus(mockUuid, 'closed', mockUserId);

      expect(result.status).toBe('closed');
      expect(result.closedAt).toBeDefined();
    });
  });

  describe('addAction', () => {
    const actionDto = {
      description: 'Test action',
      responsibleUserId: 'user-2',
      dueDate: '2026-07-15',
      notes: 'Some notes',
    };

    it('should add an action to CAPA', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue({ id: 'user-2' } as User);
      actionRepository.create.mockReturnValue(mockAction);
      actionRepository.save.mockResolvedValue(mockAction);

      const result = await service.addAction(mockUuid, actionDto, mockUserId);

      expect(actionRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        capaId: mockUuid,
        description: 'Test action',
        responsibleUserId: 'user-2',
      }));
      expect(result).toEqual(mockAction);
    });

    it('should throw BadRequestException when CAPA is closed', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, status: 'closed' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.addAction(mockUuid, actionDto, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when user not found', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.addAction(mockUuid, actionDto, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('addEffectivenessEvaluation', () => {
    const evalDto = {
      evaluatorId: 'eval-1',
      evaluationDate: '2026-07-10',
      rating: 'effective' as const,
      comments: 'Effective',
      followUpRequired: false,
    };

    it('should add evaluation to CAPA in verification status', async () => {
      const capaInVerification = { ...mockCapa, status: 'verification' };
      const qb = createMockQueryBuilder(capaInVerification);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(mockEvaluator);
      evaluationRepository.create.mockReturnValue(mockEvaluation);
      evaluationRepository.save.mockResolvedValue(mockEvaluation);
      capaRepository.save.mockResolvedValue({ ...capaInVerification, effectivenessRating: 'effective' } as CapaRecord);

      const result = await service.addEffectivenessEvaluation(mockUuid, evalDto, mockUserId);

      expect(evaluationRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        capaId: mockUuid,
        evaluatorId: 'eval-1',
        rating: 'effective',
      }));
      expect(capaRepository.save).toHaveBeenCalledWith(expect.objectContaining({ effectivenessRating: 'effective' }));
      expect(result).toEqual(mockEvaluation);
    });

    it('should throw BadRequestException when CAPA not in verification', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.addEffectivenessEvaluation(mockUuid, evalDto, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when evaluator not found', async () => {
      const qb = createMockQueryBuilder({ ...mockCapa, status: 'verification' });
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.addEffectivenessEvaluation(mockUuid, evalDto, mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getActions', () => {
    it('should return actions for a CAPA', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      actionRepository.find.mockResolvedValue([mockAction]);

      const result = await service.getActions(mockUuid);

      expect(actionRepository.find).toHaveBeenCalledWith({
        where: { capaId: mockUuid },
        relations: { responsibleUser: true },
        order: { createdAt: 'ASC' },
      });
      expect(result).toEqual([mockAction]);
    });
  });

  describe('remove', () => {
    it('should soft delete a CAPA record', async () => {
      const qb = createMockQueryBuilder(mockCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);
      capaRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.remove(mockUuid);

      expect(capaRepository.update).toHaveBeenCalledWith(mockUuid, {
        deletedAt: expect.any(Date),
        deletedBy: undefined,
      });
    });

    it('should throw NotFoundException when CAPA not found', async () => {
      const qb = createMockQueryBuilder(null);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      await expect(service.remove(mockUuid)).rejects.toThrow(NotFoundException);
    });
  });

  describe('duplicate', () => {
    it('should duplicate a CAPA record', async () => {
      capaRepository.findOne.mockResolvedValue(mockCapa);
      capaRepository.save.mockResolvedValue({ ...mockCapa, id: 'new-id' } as CapaRecord);
      capaRepository.create.mockReturnValue({ ...mockCapa, id: 'new-id' });

      const result = await service.duplicate(mockUuid, 'Duplicate CAPA');

      expect(result).toBeDefined();
      expect(result.id).toBe('new-id');
    });
  });

  describe('generateCapaNumber', () => {
    it('should generate CAPA number starting from 1', async () => {
      const qb = createMockQueryBuilder(null);
      qb.getOne.mockResolvedValue(null);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateCapaNumber();

      expect(result).toBe('CAPA-2026-0001');
    });

    it('should increment existing sequence', async () => {
      const lastCapa = { capaNumber: 'CAPA-2026-0005' } as CapaRecord;
      const qb = createMockQueryBuilder(lastCapa);
      capaRepository.createQueryBuilder.mockReturnValue(qb as any);

      const result = await (service as any).generateCapaNumber();

      expect(result).toBe('CAPA-2026-0006');
    });
  });
});
