import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { AuditProgram } from './entities/audit-program.entity';
import { AuditProgramFilterDto } from './dto/audit-program-filter.dto';
import { buildWhere, applySearch } from '../../common/utils/filter-builder';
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
import { CreateAuditProgramDto } from './dto/create-audit-program.dto';
import { UpdateAuditProgramDto } from './dto/update-audit-program.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class AuditProgramService {
  constructor(
    @InjectRepository(AuditProgram)
    private programRepository: Repository<AuditProgram>,
    @InjectRepository(AuditProgramDepartment)
    private programDeptRepository: Repository<AuditProgramDepartment>,
    @InjectRepository(AuditProgramSchedule)
    private scheduleRepository: Repository<AuditProgramSchedule>,
    @InjectRepository(AuditFrequencyMatrix)
    private frequencyMatrixRepository: Repository<AuditFrequencyMatrix>,
    @InjectRepository(AuditCriteriaType)
    private criteriaTypeRepository: Repository<AuditCriteriaType>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(DocumentAuditLink)
    private documentLinkRepository: Repository<DocumentAuditLink>,
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateAuditProgramDto, userId: string): Promise<AuditProgram> {
    const program = this.programRepository.create({
      year: dto.year,
      name: dto.name,
      description: dto.description,
      objectives: dto.objectives,
      scope: dto.scope,
      status: dto.status || 'draft',
      riskBased: dto.riskBased ?? true,
      createdById: userId,
    });
    const saved = await this.programRepository.save(program);

    if (dto.departments?.length) {
      for (const d of dto.departments) {
        const dept = this.programDeptRepository.create({
          programId: saved.id,
          departmentId: d.departmentId,
          criteriaType: d.criteriaType || 'clause',
          riskRanking: d.riskRanking ?? 1,
          riskScore: d.riskScore ?? 5.0,
          processImportance: d.processImportance || 'medium',
          previousAuditResult: d.previousAuditResult || 'none',
          lastFindingCount: d.lastFindingCount ?? 0,
          lastNcrCount: d.lastNcrCount ?? 0,
          changesDescription: d.changesDescription,
          auditFrequency: d.auditFrequency,
          lastAuditDate: d.lastAuditDate ? new Date(d.lastAuditDate) : null,
        });
        const savedDept = await this.programDeptRepository.save(dept);

        if (d.criteria?.length) {
          const criteria = d.criteria.map(c =>
            this.criteriaTypeRepository.create({
              programDepartmentId: savedDept.id,
              criteriaType: c.criteriaType || 'clause',
              criteriaId: c.criteriaId,
              criteriaName: c.criteriaName,
              isRequired: c.isRequired ?? true,
            }),
          );
          await this.criteriaTypeRepository.save(criteria);
        }
      }
    }

    return this.programRepository.findOne({
      where: { id: saved.id },
      relations: {
        programDepartments: { criteriaTypes: true },
        schedules: true,
        createdBy: true,
      },
    }) as Promise<AuditProgram>;
  }

  async findAll(filterDto?: AuditProgramFilterDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search, ...filters } = filterDto || {};
    const { departmentId, ...restFilters } = filters;
    const where = buildWhere<AuditProgram>(restFilters, {
      exactFields: ['status'],
      arrayFields: ['year'],
    });

    const qb = this.programRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.createdBy', 'createdBy')
      .leftJoinAndSelect('program.schedules', 'schedules')
      .leftJoinAndSelect('schedules.department', 'scheduleDept');

    Object.entries(where).forEach(([key, value]) => {
      qb.andWhere(`program.${key} = :${key}`, { [key]: value });
    });

    if (departmentId) {
      qb.leftJoin('program.programDepartments', 'progDept')
        .andWhere('progDept.departmentId = :departmentId', { departmentId });
    }

    applySearch(qb, search, ['name', 'description', 'year'], 'program');

    if (sortBy) {
      qb.orderBy(`program.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.orderBy('program.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<AuditProgram> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: {
        programDepartments: {
          department: true,
          criteriaTypes: true,
        },
        schedules: {
          department: true,
        },
        createdBy: true,
        approvedBy: true,
      },
    });
    if (!program) throw new NotFoundException('Audit program not found');
    return program;
  }

  async update(id: string, dto: UpdateAuditProgramDto): Promise<AuditProgram> {
    const program = await this.findOne(id);
    Object.assign(program, dto);
    await this.programRepository.save(program);

    if (dto.departments) {
      await this.programDeptRepository.delete({ programId: id });
      for (const d of dto.departments) {
        const dept = this.programDeptRepository.create({
          programId: id,
          departmentId: d.departmentId,
          criteriaType: d.criteriaType || 'clause',
          riskRanking: d.riskRanking ?? 1,
          riskScore: d.riskScore ?? 5.0,
          processImportance: d.processImportance || 'medium',
          previousAuditResult: d.previousAuditResult || 'none',
          lastFindingCount: d.lastFindingCount ?? 0,
          lastNcrCount: d.lastNcrCount ?? 0,
          changesDescription: d.changesDescription,
          auditFrequency: d.auditFrequency,
          lastAuditDate: d.lastAuditDate ? new Date(d.lastAuditDate) : null,
        });
        const savedDept = await this.programDeptRepository.save(dept);

        if (d.criteria?.length) {
          const criteria = d.criteria.map(c =>
            this.criteriaTypeRepository.create({
              programDepartmentId: savedDept.id,
              criteriaType: c.criteriaType || 'clause',
              criteriaId: c.criteriaId,
              criteriaName: c.criteriaName,
              isRequired: c.isRequired ?? true,
            }),
          );
          await this.criteriaTypeRepository.save(criteria);
        }
      }
    }

    return this.findOne(id);
  }

  async remove(id: string, userId?: string): Promise<void> {
    const program = await this.findOne(id);
    const activeAudits = await this.auditRepository.count({
      where: { programId: id, status: In(['draft', 'planned', 'in_progress', 'on_hold']) },
    });
    if (activeAudits > 0) {
      throw new BadRequestException(`Cannot delete program with ${activeAudits} active audit(s)`);
    }
    await this.programRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'audit_program',
      entityId: id,
      action: 'audit_program.deleted',
      metadata: { year: program.year, name: program.name },
      userId,
    });
  }

  async duplicate(id: string, name?: string): Promise<AuditProgram> {
    return duplicateEntity(this.programRepository, id, (clone) => {
      if (name) clone.name = name;
      clone.status = 'draft';
      return clone;
    });
  }

  async updateStatus(id: string, status: string): Promise<AuditProgram> {
    const program = await this.programRepository.findOne({ where: { id } });
    if (!program) throw new NotFoundException('Audit program not found');

    const validTransitions: Record<string, string[]> = {
      draft: ['active', 'completed'],
      active: ['completed'],
      completed: [],
    };

    const allowed = validTransitions[program.status];
    if (!allowed || !allowed.includes(status)) {
      throw new BadRequestException(`Cannot transition from ${program.status} to ${status}`);
    }

    if (status === 'completed') {
      const activeAudits = await this.auditRepository.count({
        where: { programId: id, status: In(['draft', 'planned', 'in_progress', 'on_hold']) },
      });
      if (activeAudits > 0) {
        throw new BadRequestException(`Cannot complete program with ${activeAudits} active audit(s)`);
      }
    }

    program.status = status;
    return this.programRepository.save(program);
  }

  async generateSchedule(id: string, userId: string): Promise<AuditProgramSchedule[]> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: {
        programDepartments: {
          department: true,
          criteriaTypes: true,
        },
      },
    });
    if (!program) throw new NotFoundException('Audit program not found');

    if (!program.programDepartments?.length) {
      throw new BadRequestException('Program has no departments assigned');
    }

    await this.scheduleRepository.delete({ programId: id });

    const schedules: AuditProgramSchedule[] = [];

    for (const dept of program.programDepartments) {
      let frequencyMonths = dept.auditFrequency;

      if (program.riskBased) {
        frequencyMonths = this.calculateFrequencyFromRisk(dept);
      }

      const monthsToSchedule: number[] = [];
      if (frequencyMonths >= 12) {
        const startMonth = dept.riskRanking % 12 || 1;
        monthsToSchedule.push(startMonth);
      } else {
        for (let m = 1; m <= 12; m += frequencyMonths) {
          monthsToSchedule.push(m);
        }
      }

      const criteriaType = dept.criteriaType || 'clause';

      if (criteriaType === 'document') {
        const documents = await this.documentRepository.find({
          where: { departmentId: dept.departmentId },
        });

        if (documents.length) {
          const perMonth = Math.max(1, Math.ceil(documents.length / monthsToSchedule.length));
          const assignedDocs = documents.slice(0, perMonth);

          for (let i = 0; i < monthsToSchedule.length; i++) {
            const doc = assignedDocs[i % assignedDocs.length];
            schedules.push(
              this.scheduleRepository.create({
                programId: id,
                month: monthsToSchedule[i],
                departmentId: dept.departmentId,
                criteriaType: 'document',
                criteriaId: doc.id,
                status: 'planned',
              }),
            );
          }
        } else {
          for (const month of monthsToSchedule) {
            schedules.push(
              this.scheduleRepository.create({
                programId: id,
                month,
                departmentId: dept.departmentId,
                criteriaType: 'document',
                criteriaId: null,
                status: 'planned',
              }),
            );
          }
        }
      } else {
        const clauses = await this.clauseRepository.find();

        if (clauses.length) {
          const perMonth = Math.max(1, Math.ceil(clauses.length / monthsToSchedule.length));
          const assignedClauses = clauses.slice(0, perMonth);

          for (let i = 0; i < monthsToSchedule.length; i++) {
            const clause = assignedClauses[i % assignedClauses.length];
            schedules.push(
              this.scheduleRepository.create({
                programId: id,
                month: monthsToSchedule[i],
                departmentId: dept.departmentId,
                criteriaType: 'clause',
                criteriaId: clause.id,
                status: 'planned',
              }),
            );
          }
        } else {
          for (const month of monthsToSchedule) {
            schedules.push(
              this.scheduleRepository.create({
                programId: id,
                month,
                departmentId: dept.departmentId,
                criteriaType: 'clause',
                criteriaId: null,
                status: 'planned',
              }),
            );
          }
        }
      }
    }

    if (!schedules.length) {
      throw new BadRequestException('No criteria found for the assigned departments');
    }

    return this.scheduleRepository.save(schedules);
  }

  async createAuditsFromSchedule(id: string, userId: string): Promise<Audit[]> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: { schedules: { department: true } },
    });
    if (!program) throw new NotFoundException('Audit program not found');
    if (program.status !== 'active') throw new BadRequestException('Program must be active to generate audits');

    const schedules = program.schedules?.filter(s => s.status === 'planned') || [];
    if (!schedules.length) {
      throw new BadRequestException('No planned schedules found for this program');
    }

    const scheduleGroups = new Map<string, { schedules: AuditProgramSchedule[]; depId: string; month: number }>();
    for (const sched of schedules) {
      const key = `${sched.departmentId}-${sched.month}`;
      if (!scheduleGroups.has(key)) {
        scheduleGroups.set(key, { schedules: [], depId: sched.departmentId, month: sched.month });
      }
      scheduleGroups.get(key)!.schedules.push(sched);
    }

    const audits: Audit[] = [];
    for (const [, group] of scheduleGroups) {
      const year = program.year;
      const startDate = new Date(year, group.month - 1, 1);
      const endDate = new Date(year, group.month, 0);

      const criteriaType = group.schedules[0]?.criteriaType || 'clause';

      let clauses: IsoClause[] = [];
      let criteriaText = '';

      let docIds: string[] = [];

      if (criteriaType === 'document') {
        docIds = group.schedules.map(s => s.criteriaId).filter((id): id is string => Boolean(id));
        const docs = docIds.length ? await this.documentRepository.findBy({ id: In(docIds) }) : [];
        criteriaText = docs.map(d => `${d.code || ''} ${d.title}`.trim()).join(', ');
      } else {
        const clauseIds = group.schedules.map(s => s.criteriaId).filter((id): id is string => Boolean(id));
        clauses = clauseIds.length ? await this.clauseRepository.findBy({ id: In(clauseIds) }) : [];
        criteriaText = clauses.map(c => `${c.clauseNumber} ${c.title}`.trim()).join(', ');
      }

      const audit = this.auditRepository.create({
        programId: id,
        departmentId: group.depId,
        auditType: 'internal',
        title: `${program.name} - ${group.schedules[0]?.department?.name || 'Department'} - Month ${group.month}`,
        scope: `Scheduled audit for ${program.name}`,
        criteria: criteriaText,
        status: 'draft',
        startDate,
        endDate,
        scheduledStart: startDate,
        scheduledEnd: endDate,
        createdById: userId,
        clauses,
      });

      const saved = await this.auditRepository.save(audit);

      if (criteriaType === 'document' && docIds.length && saved.id) {
        const links = docIds.map(docId =>
          this.documentLinkRepository.create({
            documentId: docId,
            sourceType: 'audit',
            sourceId: saved.id,
          }),
        );
        await this.documentLinkRepository.save(links);
      }

      audits.push(saved);
    }

    const scheduleIds = schedules.map(s => s.id);
    await this.scheduleRepository.update(scheduleIds, { status: 'generated' });

    return audits;
  }

  async getMatrix(id: string): Promise<any> {
    const program = await this.findOne(id);
    const departments = await this.departmentRepository.find();
    const clauses = await this.clauseRepository.find();

    const audits = await this.auditRepository.find({
      where: { programId: id },
      relations: {
    clauses: true,
    department: true
},
    });

    const matrix = departments.map(dept => {
      const deptAudits = audits.filter(a => a.departmentId === dept.id);
      const clauseCoverage = clauses.map(clause => {
        const covered = deptAudits.some(a =>
          a.clauses?.some(c => c.id === clause.id),
        );
        return {
          clauseId: clause.id,
          clauseNumber: clause.clauseNumber,
          title: clause.title,
          covered,
          lastAuditDate: deptAudits.length > 0 ? deptAudits[0].endDate : null,
        };
      });
      return {
        departmentId: dept.id,
        departmentName: dept.name,
        totalAudits: deptAudits.length,
        clauseCoverage,
      };
    });

    return { program, matrix };
  }

  async getResourceReport(id: string): Promise<any> {
    const program = await this.findOne(id);
    const audits = await this.auditRepository.find({
      where: { programId: id },
      relations: {
    auditors: true,
    leadAuditor: true
},
    });

    const auditorMap = new Map<string, { name: string; count: number; leadCount: number; totalHours: number }>();

    for (const audit of audits) {
      if (audit.leadAuditor) {
        const key = audit.leadAuditor.id;
        const existing = auditorMap.get(key) || { name: `${audit.leadAuditor.firstName} ${audit.leadAuditor.lastName}`, count: 0, leadCount: 0, totalHours: 0 };
        existing.count++;
        existing.leadCount++;
        auditorMap.set(key, existing);
      }
      for (const auditor of audit.auditors || []) {
        const key = auditor.id;
        const existing = auditorMap.get(key) || { name: `${auditor.firstName} ${auditor.lastName}`, count: 0, leadCount: 0, totalHours: 0 };
        existing.count++;
        auditorMap.set(key, existing);
      }
    }

    return {
      programId: program.id,
      programName: program.name,
      year: program.year,
      totalAudits: audits.length,
      totalAuditors: auditorMap.size,
      auditorAllocations: Array.from(auditorMap.entries()).map(([id, data]) => ({
        auditorId: id,
        auditorName: data.name,
        assignedAudits: data.count,
        leadAudits: data.leadCount,
      })),
    };
  }

  async getProgramStats(id: string): Promise<{
    totalAudits: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    scheduleProgress: { total: number; completed: number; pending: number };
    departmentCoverage: { departmentId: string; departmentName: string; auditCount: number }[];
  }> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: { programDepartments: { department: true }, schedules: { department: true } },
    });
    if (!program) throw new NotFoundException('Audit program not found');

    const audits = await this.auditRepository.find({
      where: { programId: id },
      relations: { department: true },
    });

    const byStatus: Record<string, number> = {};
    const byType: Record<string, number> = {};
    const deptMap = new Map<string, { departmentId: string; departmentName: string; auditCount: number }>();

    for (const audit of audits) {
      byStatus[audit.status] = (byStatus[audit.status] || 0) + 1;
      byType[audit.auditType] = (byType[audit.auditType] || 0) + 1;
      if (audit.departmentId) {
        const existing = deptMap.get(audit.departmentId) || {
          departmentId: audit.departmentId,
          departmentName: audit.department?.name || 'Unknown',
          auditCount: 0,
        };
        existing.auditCount++;
        deptMap.set(audit.departmentId, existing);
      }
    }

    const totalSchedules = program.schedules?.length || 0;
    const completedSchedules = program.schedules?.filter(s => s.status === 'generated' || s.status === 'completed').length || 0;

    return {
      totalAudits: audits.length,
      byStatus,
      byType,
      scheduleProgress: {
        total: totalSchedules,
        completed: completedSchedules,
        pending: totalSchedules - completedSchedules,
      },
      departmentCoverage: Array.from(deptMap.values()),
    };
  }

  async getPreviousAuditResults(departmentId: string): Promise<{
    lastAuditDate: Date | null;
    lastAuditResult: string;
    findingCount: number;
    ncrCount: number;
    riskScore: number;
  }> {
    const lastAudit = await this.auditRepository.findOne({
      where: { departmentId, status: 'completed' },
      order: { endDate: 'DESC' },
      relations: { findings: true, ncrs: true },
    });

    if (!lastAudit) {
      return {
        lastAuditDate: null,
        lastAuditResult: 'none',
        findingCount: 0,
        ncrCount: 0,
        riskScore: 5.0,
      };
    }

    const findingCount = lastAudit.findings?.length || 0;
    const ncrCount = lastAudit.ncrs?.length || 0;

    let lastAuditResult = 'conforming';
    if (ncrCount > 0) {
      lastAuditResult = 'major';
    } else if (findingCount > 0) {
      lastAuditResult = 'minor';
    }

    const riskScore = this.calculateRiskScoreFromResults(findingCount, ncrCount);

    return {
      lastAuditDate: lastAudit.endDate,
      lastAuditResult,
      findingCount,
      ncrCount,
      riskScore,
    };
  }

  calculateRiskScoreFromResults(findingCount: number, ncrCount: number): number {
    let score = 5.0;
    score += ncrCount * 1.5;
    score += findingCount * 0.5;
    return Math.min(10, Math.max(1, score));
  }

  calculateFrequencyFromRisk(dept: AuditProgramDepartment): number {
    const riskScore = dept.riskScore || 5.0;
    const processImportance = dept.processImportance || 'medium';
    const previousAuditResult = dept.previousAuditResult || 'none';

    let baseFrequency = 12;

    if (riskScore >= 8) {
      baseFrequency = 3;
    } else if (riskScore >= 6) {
      baseFrequency = 6;
    } else if (riskScore >= 4) {
      baseFrequency = 9;
    } else {
      baseFrequency = 12;
    }

    if (processImportance === 'high') {
      baseFrequency = Math.max(3, baseFrequency - 3);
    } else if (processImportance === 'low') {
      baseFrequency = Math.min(12, baseFrequency + 3);
    }

    if (previousAuditResult === 'major') {
      baseFrequency = Math.max(3, baseFrequency - 3);
    } else if (previousAuditResult === 'minor') {
      baseFrequency = Math.max(3, baseFrequency - 1);
    }

    return baseFrequency;
  }

  async reviewProgram(id: string, userId: string, comments: string): Promise<AuditProgram> {
    const program = await this.findOne(id);
    if (program.status !== 'draft') {
      throw new BadRequestException('Only draft programs can be reviewed');
    }

    program.reviewComments = comments;
    program.status = 'reviewed';
    await this.programRepository.save(program);

    await this.auditTrailService.log({
      entityType: 'audit_program',
      entityId: id,
      action: 'audit_program.reviewed',
      metadata: { comments },
      userId,
    });

    return this.findOne(id);
  }

  async approveProgram(id: string, userId: string): Promise<AuditProgram> {
    const program = await this.findOne(id);
    if (program.status !== 'reviewed') {
      throw new BadRequestException('Only reviewed programs can be approved');
    }

    program.status = 'active';
    program.approvedById = userId;
    program.approvalDate = new Date();
    await this.programRepository.save(program);

    await this.auditTrailService.log({
      entityType: 'audit_program',
      entityId: id,
      action: 'audit_program.approved',
      userId,
    });

    return this.findOne(id);
  }
}
