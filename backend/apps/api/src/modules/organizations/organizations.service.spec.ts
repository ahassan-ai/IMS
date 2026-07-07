import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { Organization } from './entities/organization.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let organizationRepository: jest.Mocked<Repository<Organization>>;

  const mockOrganization = {
    id: 'org-1',
    name: 'My Company',
    code: 'MC001',
    nameAr: 'شركتي',
    description: 'Company description',
    isActive: true,
    address: '123 Main Street',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    postalCode: '12345',
    phone: '+966 11 123 4567',
    email: 'info@company.com',
    website: 'https://company.com',
    logoUrl: null,
    taxNumber: '300123456700003',
    commercialRegisterNumber: '1010123456',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as Organization;

  const auditTrailService = { log: jest.fn().mockResolvedValue(undefined) };

  beforeEach(async () => {
    organizationRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as Organization),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      remove: jest.fn().mockResolvedValue(undefined),
      update: jest.fn().mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] }),
    } as unknown as jest.Mocked<Repository<Organization>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        { provide: getRepositoryToken(Organization), useValue: organizationRepository },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an organization', async () => {
      const dto = { name: 'New Org', code: 'NO001' };
      organizationRepository.save.mockResolvedValue({ id: 'org-2', ...dto } as unknown as Organization);

      const result = await service.create(dto as any, 'user-1');

      expect(result.name).toBe('New Org');
      expect(result.code).toBe('NO001');
      expect(organizationRepository.create).toHaveBeenCalledWith(dto);
      expect(organizationRepository.save).toHaveBeenCalled();
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'organization', action: 'organization.created', userId: 'user-1' }));
    });
  });

  describe('findAll', () => {
    it('should return all organizations ordered by name', async () => {
      const orgs = [mockOrganization];
      organizationRepository.find.mockResolvedValue(orgs);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(organizationRepository.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    });

    it('should return empty array when no organizations', async () => {
      organizationRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return an organization by id', async () => {
      organizationRepository.findOne.mockResolvedValue(mockOrganization);

      const result = await service.findOne('org-1');

      expect(result.id).toBe('org-1');
      expect(organizationRepository.findOne).toHaveBeenCalledWith({ where: { id: 'org-1' } });
    });

    it('should throw NotFoundException for missing organization', async () => {
      organizationRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByCode', () => {
    it('should return an organization by code', async () => {
      organizationRepository.findOne.mockResolvedValue(mockOrganization);

      const result = await service.findByCode('MC001');

      expect(result.code).toBe('MC001');
      expect(organizationRepository.findOne).toHaveBeenCalledWith({ where: { code: 'MC001' } });
    });

    it('should throw NotFoundException for missing code', async () => {
      organizationRepository.findOne.mockResolvedValue(null);

      await expect(service.findByCode('INVALID')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an organization', async () => {
      organizationRepository.findOne.mockResolvedValue(mockOrganization);
      organizationRepository.save.mockResolvedValue({ ...mockOrganization, name: 'Updated Company' } as Organization);

      const result = await service.update('org-1', { name: 'Updated Company' } as any, 'user-1');

      expect(result.name).toBe('Updated Company');
      expect(organizationRepository.save).toHaveBeenCalled();
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'organization', entityId: 'org-1', action: 'organization.updated' }));
    });

    it('should throw NotFoundException when updating missing org', async () => {
      organizationRepository.findOne.mockResolvedValue(null);

      await expect(service.update('missing', {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft-delete an organization', async () => {
      organizationRepository.findOne.mockResolvedValue(mockOrganization);

      await service.remove('org-1', 'user-1');

      expect(organizationRepository.update).toHaveBeenCalledWith('org-1', expect.objectContaining({ deletedAt: expect.any(Date), deletedBy: 'user-1' }));
      expect(auditTrailService.log).toHaveBeenCalledWith(expect.objectContaining({ entityType: 'organization', entityId: 'org-1', action: 'organization.deleted' }));
    });

    it('should throw NotFoundException when removing missing org', async () => {
      organizationRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getActive', () => {
    it('should return active organizations ordered by name', async () => {
      const activeOrgs = [mockOrganization];
      organizationRepository.find.mockResolvedValue(activeOrgs);

      const result = await service.getActive();

      expect(result).toHaveLength(1);
      expect(organizationRepository.find).toHaveBeenCalledWith({
        where: { isActive: true },
        order: { name: 'ASC' },
      });
    });

    it('should return empty array when no active organizations', async () => {
      organizationRepository.find.mockResolvedValue([]);

      const result = await service.getActive();

      expect(result).toHaveLength(0);
    });
  });
});
