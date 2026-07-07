import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditProgramService } from './audit-program.service';
import { AuditProgram } from './entities/audit-program.entity';
import { AuditProgramDepartment } from './entities/audit-program-department.entity';
import { AuditProgramSchedule } from './entities/audit-program-schedule.entity';
import { AuditFrequencyMatrix } from './entities/audit-frequency-matrix.entity';
import { AuditCriteriaType } from './entities/audit-criteria-type.entity';
import { Department } from '../departments/entities/department.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Document } from '../documents/entities/document.entity';
import { DocumentAuditLink } from '../documents/entities/document-audit-link.entity';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('AuditProgramService', () => {
  let service: AuditProgramService;
  let programRepository: jest.Mocked<Repository<AuditProgram>>;
  let auditRepository: jest.Mocked<Repository<Audit>>;

  const mockProgram = {
    id: 'prog-1',
    year: 2026,
    name: 'Test Program',
    status: 'draft',
    riskBased: true,
    createdById: 'user-1',
    programDepartments: [],
  } as unknown as AuditProgram;

  beforeEach(async () => {
    const programRepoMock = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
      remove: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<Repository<AuditProgram>>;

    const auditRepoMock = {
      count: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    } as unknown as jest.Mocked<Repository<Audit>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditProgramService,
        { provide: getRepositoryToken(AuditProgram), useValue: programRepoMock },
        { provide: getRepositoryToken(AuditProgramDepartment), useValue: { create: jest.fn(), save: jest.fn(), delete: jest.fn() } },
        { provide: getRepositoryToken(AuditProgramSchedule), useValue: { create: jest.fn(), save: jest.fn(), delete: jest.fn() } },
        { provide: getRepositoryToken(AuditFrequencyMatrix), useValue: { findOne: jest.fn() } },
        { provide: getRepositoryToken(AuditCriteriaType), useValue: { create: jest.fn(), save: jest.fn(), delete: jest.fn() } },
        { provide: getRepositoryToken(Department), useValue: { find: jest.fn() } },
        { provide: getRepositoryToken(IsoClause), useValue: { find: jest.fn(), findBy: jest.fn() } },
        { provide: getRepositoryToken(Document), useValue: { find: jest.fn(), findBy: jest.fn() } },
        { provide: getRepositoryToken(DocumentAuditLink), useValue: { create: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(Audit), useValue: auditRepoMock },
        { provide: getRepositoryToken(Finding), useValue: { find: jest.fn() } },
        { provide: getRepositoryToken(Ncr), useValue: { find: jest.fn() } },
        { provide: AuditTrailService, useValue: { log: jest.fn().mockResolvedValue(undefined) } },
      ],
    }).compile();

    service = module.get<AuditProgramService>(AuditProgramService);
    programRepository = module.get(getRepositoryToken(AuditProgram));
    auditRepository = module.get(getRepositoryToken(Audit));
  });

  describe('updateStatus', () => {
    it('should transition from draft to active', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);
      programRepository.save.mockResolvedValue({ ...mockProgram, status: 'active' } as AuditProgram);

      const result = await service.updateStatus('prog-1', 'active');
      expect(result.status).toBe('active');
    });

    it('should reject transition from draft to completed if active audits exist', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);
      auditRepository.count.mockResolvedValue(2);

      await expect(service.updateStatus('prog-1', 'completed')).rejects.toThrow(BadRequestException);
    });

    it('should reject invalid transition', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);

      await expect(service.updateStatus('prog-1', 'draft')).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete program with no active audits', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);
      auditRepository.count.mockResolvedValue(0);

      await service.remove('prog-1', 'user-1');
      expect(programRepository.update).toHaveBeenCalledWith('prog-1', {
        deletedAt: expect.any(Date),
        deletedBy: 'user-1',
      });
    });

    it('should reject deletion if active audits exist', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);
      auditRepository.count.mockResolvedValue(3);

      await expect(service.remove('prog-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException for missing program', async () => {
      programRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return program when found', async () => {
      programRepository.findOne.mockResolvedValue(mockProgram);

      const result = await service.findOne('prog-1');
      expect(result).toEqual(mockProgram);
    });

    it('should throw NotFoundException when not found', async () => {
      programRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('reviewProgram', () => {
    it('should review a draft program', async () => {
      const draftProgram = { ...mockProgram, status: 'draft', programDepartments: [], schedules: [], createdBy: null, approvedBy: null } as unknown as AuditProgram;
      const reviewedProgram = { ...draftProgram, status: 'reviewed', reviewComments: 'Looks good' } as unknown as AuditProgram;
      programRepository.findOne.mockResolvedValueOnce(draftProgram);
      programRepository.save.mockResolvedValue(reviewedProgram);
      programRepository.findOne.mockResolvedValueOnce(reviewedProgram);

      const result = await service.reviewProgram('prog-1', 'user-1', 'Looks good');
      expect(result.status).toBe('reviewed');
    });

    it('should reject review if not draft', async () => {
      const activeProgram = { ...mockProgram, status: 'active', programDepartments: [], schedules: [], createdBy: null, approvedBy: null } as unknown as AuditProgram;
      programRepository.findOne.mockResolvedValue(activeProgram);

      await expect(service.reviewProgram('prog-1', 'user-1', 'comment')).rejects.toThrow(BadRequestException);
    });
  });

  describe('approveProgram', () => {
    it('should approve a reviewed program', async () => {
      const reviewedProgram = { ...mockProgram, status: 'reviewed', programDepartments: [], schedules: [], createdBy: null, approvedBy: null } as unknown as AuditProgram;
      const activeProgram = { ...reviewedProgram, status: 'active' } as unknown as AuditProgram;
      programRepository.findOne.mockResolvedValueOnce(reviewedProgram);
      programRepository.save.mockResolvedValue(activeProgram);
      programRepository.findOne.mockResolvedValueOnce(activeProgram);

      const result = await service.approveProgram('prog-1', 'user-1');
      expect(result.status).toBe('active');
    });

    it('should reject approval if not reviewed', async () => {
      const draftProgram = { ...mockProgram, status: 'draft', programDepartments: [], schedules: [], createdBy: null, approvedBy: null } as unknown as AuditProgram;
      programRepository.findOne.mockResolvedValue(draftProgram);

      await expect(service.approveProgram('prog-1', 'user-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('calculateRiskScoreFromResults', () => {
    it('should return base score for no findings', () => {
      const score = service.calculateRiskScoreFromResults(0, 0);
      expect(score).toBe(5.0);
    });

    it('should increase score for findings', () => {
      const score = service.calculateRiskScoreFromResults(3, 0);
      expect(score).toBe(6.5);
    });

    it('should increase score more for NCRs', () => {
      const score = service.calculateRiskScoreFromResults(0, 2);
      expect(score).toBe(8.0);
    });

    it('should cap at 10', () => {
      const score = service.calculateRiskScoreFromResults(10, 5);
      expect(score).toBe(10);
    });
  });

  describe('calculateFrequencyFromRisk', () => {
    it('should return 3 months for high risk', () => {
      const dept = { riskScore: 9, processImportance: 'medium', previousAuditResult: 'none', auditFrequency: 12 } as any;
      const freq = service.calculateFrequencyFromRisk(dept);
      expect(freq).toBe(3);
    });

    it('should return 12 months for low risk', () => {
      const dept = { riskScore: 2, processImportance: 'medium', previousAuditResult: 'none', auditFrequency: 12 } as any;
      const freq = service.calculateFrequencyFromRisk(dept);
      expect(freq).toBe(12);
    });

    it('should reduce frequency for high importance processes', () => {
      const dept = { riskScore: 5, processImportance: 'high', previousAuditResult: 'none', auditFrequency: 12 } as any;
      const freq = service.calculateFrequencyFromRisk(dept);
      expect(freq).toBe(6);
    });

    it('should reduce frequency for major previous findings', () => {
      const dept = { riskScore: 5, processImportance: 'medium', previousAuditResult: 'major', auditFrequency: 12 } as any;
      const freq = service.calculateFrequencyFromRisk(dept);
      expect(freq).toBe(6);
    });
  });
});
