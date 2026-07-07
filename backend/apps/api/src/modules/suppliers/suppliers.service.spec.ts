import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { Supplier } from './entities/supplier.entity';
import { SupplierEvaluation } from './entities/supplier-evaluation.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('SuppliersService', () => {
  let service: SuppliersService;
  let supplierRepository: jest.Mocked<Repository<Supplier>>;
  let evaluationRepository: jest.Mocked<Repository<SupplierEvaluation>>;

  const mockSupplier = {
    id: 'sup-1',
    supplierNumber: 'SUP-00001',
    name: 'Acme Corp',
    email: 'acme@example.com',
    status: 'pending',
    isActive: true,
    lastScore: null,
    lastEvaluationDate: null,
    evaluations: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as Supplier;

  const mockEvaluation = {
    id: 'eval-1',
    supplierId: 'sup-1',
    totalScore: 85,
    evaluationDate: new Date('2026-06-01'),
    comments: 'Good performance',
    createdAt: new Date(),
  } as unknown as SupplierEvaluation;

  let qbGetRawOne: jest.Mock;

  beforeEach(async () => {
    qbGetRawOne = jest.fn().mockResolvedValue({ supplierNumber: 'SUP-00005' });

    supplierRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as Supplier),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] }),
      remove: jest.fn().mockResolvedValue(undefined),
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawOne: qbGetRawOne,
      } as any),
    } as unknown as jest.Mocked<Repository<Supplier>>;

    evaluationRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as SupplierEvaluation),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    } as unknown as jest.Mocked<Repository<SupplierEvaluation>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuppliersService,
        { provide: getRepositoryToken(Supplier), useValue: supplierRepository },
        { provide: getRepositoryToken(SupplierEvaluation), useValue: evaluationRepository },
        { provide: AuditTrailService, useValue: { log: jest.fn() } },
      ],
    }).compile();

    service = module.get<SuppliersService>(SuppliersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a supplier with generated number', async () => {
      const dto = { name: 'New Supplier', email: 'new@example.com' };
      const expectedNumber = 'SUP-00006';
      supplierRepository.save.mockResolvedValue({ ...mockSupplier, ...dto, supplierNumber: expectedNumber } as Supplier);

      const result = await service.create(dto as any);

      expect(result.supplierNumber).toBe(expectedNumber);
      expect(result.name).toBe('New Supplier');
      expect(supplierRepository.create).toHaveBeenCalledWith(expect.objectContaining(dto));
      expect(supplierRepository.save).toHaveBeenCalled();
    });

    it('should generate SUP-00001 when no suppliers exist', async () => {
      qbGetRawOne.mockResolvedValue(null);
      const dto = { name: 'First Supplier' };
      supplierRepository.save.mockResolvedValue({ ...mockSupplier, name: 'First Supplier', supplierNumber: 'SUP-00001' } as Supplier);

      const result = await service.create(dto as any);

      expect(result.supplierNumber).toBe('SUP-00001');
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const suppliers = [mockSupplier];
      supplierRepository.findAndCount.mockResolvedValue([suppliers, 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
      expect(supplierRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 10 }),
      );
    });

    it('should return empty result when no suppliers', async () => {
      supplierRepository.findAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll();

      expect(result.data).toHaveLength(0);
      expect(result.meta.total).toBe(0);
    });
  });

  describe('findOne', () => {
    it('should return a supplier by id', async () => {
      supplierRepository.findOne.mockResolvedValue(mockSupplier);

      const result = await service.findOne('sup-1');

      expect(result.id).toBe('sup-1');
      expect(supplierRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'sup-1' },
        relations: { evaluations: { evaluator: true } },
      });
    });

    it('should throw NotFoundException for missing supplier', async () => {
      supplierRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a supplier', async () => {
      supplierRepository.findOne.mockResolvedValue(mockSupplier);
      supplierRepository.save.mockResolvedValue({ ...mockSupplier, name: 'Updated Corp' } as Supplier);

      const result = await service.update('sup-1', { name: 'Updated Corp' } as any);

      expect(result.name).toBe('Updated Corp');
      expect(supplierRepository.save).toHaveBeenCalled();
    });
  });

  describe('duplicate', () => {
    it('should duplicate a supplier', async () => {
      const original = { ...mockSupplier };
      supplierRepository.findOne.mockResolvedValue(original);
      supplierRepository.create.mockReturnValue({ name: 'Acme Corp (Copy)', status: 'pending' } as Supplier);
      supplierRepository.save.mockResolvedValue({ ...mockSupplier, id: 'sup-2', name: 'Acme Corp (Copy)', status: 'pending' } as Supplier);

      const result = await service.duplicate('sup-1', 'Acme Corp (Copy)');

      expect(result).toBeDefined();
      expect(supplierRepository.findOne).toHaveBeenCalledWith({ where: { id: 'sup-1' } as any });
    });
  });

  describe('remove', () => {
    it('should soft delete a supplier', async () => {
      supplierRepository.findOne.mockResolvedValue(mockSupplier);

      await service.remove('sup-1');

      expect(supplierRepository.update).toHaveBeenCalledWith(
        'sup-1',
        expect.objectContaining({ deletedAt: expect.any(Date) }),
      );
    });
  });

  describe('addEvaluation', () => {
    it('should add an evaluation and update supplier last score', async () => {
      const dto = { supplierId: 'sup-1', evaluationDate: '2026-06-01', totalScore: 85, comments: 'Good' };
      const savedEval = { id: 'eval-1', ...dto, evaluationDate: new Date(dto.evaluationDate), createdAt: new Date() } as unknown as SupplierEvaluation;
      evaluationRepository.save.mockResolvedValue(savedEval);
      supplierRepository.update.mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });

      const result = await service.addEvaluation(dto as any);

      expect(result.id).toBe('eval-1');
      expect(evaluationRepository.create).toHaveBeenCalledWith(dto);
      expect(supplierRepository.update).toHaveBeenCalledWith('sup-1', {
        lastScore: 85,
        lastEvaluationDate: new Date(dto.evaluationDate),
      });
    });
  });

  describe('findEvaluations', () => {
    it('should return evaluations for a supplier', async () => {
      const evaluations = [mockEvaluation];
      evaluationRepository.find.mockResolvedValue(evaluations);

      const result = await service.findEvaluations('sup-1');

      expect(result).toHaveLength(1);
      expect(evaluationRepository.find).toHaveBeenCalledWith({
        where: { supplierId: 'sup-1' },
        order: { createdAt: 'DESC' },
        relations: { evaluator: true },
      });
    });
  });
});
