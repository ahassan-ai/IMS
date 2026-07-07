import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { DepartmentsService } from './departments.service';
import { Department } from './entities/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('DepartmentsService', () => {
  let service: DepartmentsService;
  let repository: jest.Mocked<Repository<Department>>;

  const mockDepartment = {
    id: 'dept-1',
    name: 'Quality Assurance',
    code: 'QA',
    parentId: null,
    parent: null,
    children: [],
    manager: null,
    managerId: null,
    isActive: true,
    createdAt: new Date(),
  } as unknown as Department;

  const mockChildDepartment = {
    id: 'dept-2',
    name: 'Quality Control',
    code: 'QC',
    parentId: 'dept-1',
    parent: mockDepartment,
    children: [],
    manager: null,
    managerId: null,
    isActive: true,
    createdAt: new Date(),
  } as unknown as Department;

  const auditTrailService = { log: jest.fn().mockResolvedValue(undefined) };

  beforeEach(async () => {
    const repoMock = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as Department),
      save: jest.fn().mockImplementation((entity) => Promise.resolve({ id: 'new-id', ...entity } as Department)),
      update: jest.fn().mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] }),
      remove: jest.fn().mockResolvedValue(undefined),
      manager: {
        update: jest.fn().mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] }),
      },
    } as unknown as jest.Mocked<Repository<Department>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DepartmentsService,
        { provide: getRepositoryToken(Department), useValue: repoMock },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).compile();

    service = module.get<DepartmentsService>(DepartmentsService);
    repository = module.get(getRepositoryToken(Department));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a department', async () => {
      const dto = { name: 'QA', code: 'QA' };
      repository.save.mockResolvedValue({ id: 'new-id', ...dto } as unknown as Department);

      const result = await service.create(dto as unknown as CreateDepartmentDto, 'user-1');

      expect(result.name).toBe('QA');
      expect(result.code).toBe('QA');
      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalled();
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'department', action: 'department.created', userId: 'user-1' }));
    });
  });

  describe('findAll', () => {
    it('should return all departments ordered by name', async () => {
      repository.find.mockResolvedValue([mockDepartment]);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(repository.find).toHaveBeenCalledWith({
        relations: {
    parent: true,
    children: true,
    manager: true
},
        order: { name: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a department by id', async () => {
      repository.findOne.mockResolvedValue(mockDepartment);

      const result = await service.findOne('dept-1');

      expect(result.id).toBe('dept-1');
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: 'dept-1' },
        relations: {
    parent: true,
    children: true,
    manager: true
},
      });
    });

    it('should throw NotFoundException for missing department', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a department', async () => {
      repository.findOne.mockResolvedValue(mockDepartment);
      repository.save.mockResolvedValue({ ...mockDepartment, name: 'Updated QA' } as unknown as Department);

      const result = await service.update('dept-1', { name: 'Updated QA' } as unknown as UpdateDepartmentDto, 'user-1');

      expect(result.name).toBe('Updated QA');
      expect(repository.save).toHaveBeenCalled();
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'department', action: 'department.updated', userId: 'user-1' }));
    });
  });

  describe('remove', () => {
    it('should soft-delete a department and clear references', async () => {
      repository.findOne.mockResolvedValue(mockDepartment);

      await service.remove('dept-1', 'user-1');

      expect(repository.update).toHaveBeenCalledWith(
        { parentId: 'dept-1' },
        { parentId: null },
      );
      expect(repository.update).toHaveBeenCalledWith('dept-1', expect.objectContaining({ deletedAt: expect.any(Date), deletedBy: 'user-1' }));
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'department', entityId: 'dept-1', action: 'department.deleted' }));
    });
  });

  describe('getTree', () => {
    it('should build department tree', async () => {
      repository.find.mockResolvedValue([mockDepartment, mockChildDepartment]);

      const result = await service.getTree();

      expect(result).toHaveLength(1);
      expect(result[0].children).toHaveLength(1);
      expect(result[0].children[0].id).toBe('dept-2');
    });

    it('should return flat list if no parents', async () => {
      const flatDepts = [
        { ...mockDepartment, parentId: null },
        { ...mockChildDepartment, parentId: null },
      ] as unknown as Department[];
      repository.find.mockResolvedValue(flatDepts);

      const result = await service.getTree();

      expect(result).toHaveLength(2);
    });
  });
});
