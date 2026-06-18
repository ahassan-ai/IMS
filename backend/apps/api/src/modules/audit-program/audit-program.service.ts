import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { AuditProgram } from './entities/audit-program.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { AuditProgramDepartment } from './entities/audit-program-department.entity';
import { AuditProgramSchedule } from './entities/audit-program-schedule.entity';
import { AuditFrequencyMatrix } from './entities/audit-frequency-matrix.entity';
import { Department } from '../departments/entities/department.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Audit } from '../audits/entities/audit.entity';
import { CreateAuditProgramDto } from './dto/create-audit-program.dto';
import { UpdateAuditProgramDto } from './dto/update-audit-program.dto';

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
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
  ) {}

  async create(dto: CreateAuditProgramDto, userId: string): Promise<AuditProgram> {
    const program = this.programRepository.create({
      year: dto.year,
      name: dto.name,
      description: dto.description,
      status: dto.status || 'draft',
      riskBased: dto.riskBased ?? true,
      createdById: userId,
    });
    const saved = await this.programRepository.save(program);

    if (dto.departments?.length) {
      const depts = dto.departments.map(d =>
        this.programDeptRepository.create({
          programId: saved.id,
          departmentId: d.departmentId,
          riskRanking: d.riskRanking ?? 1,
          auditFrequency: d.auditFrequency,
          lastAuditDate: d.lastAuditDate ? new Date(d.lastAuditDate) : null,
        }),
      );
      await this.programDeptRepository.save(depts);
    }

    return this.programRepository.findOne({
      where: { id: saved.id },
      relations: ['programDepartments', 'schedules', 'createdBy'],
    }) as Promise<AuditProgram>;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { year: 'DESC', createdAt: 'DESC' };
    const [data, total] = await this.programRepository.findAndCount({
      relations: ['programDepartments', 'programDepartments.department', 'schedules', 'createdBy'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<AuditProgram> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['programDepartments', 'programDepartments.department', 'schedules', 'schedules.department', 'schedules.clause', 'createdBy', 'approvedBy'],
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
      const depts = dto.departments.map(d =>
        this.programDeptRepository.create({
          programId: id,
          departmentId: d.departmentId,
          riskRanking: d.riskRanking ?? 1,
          auditFrequency: d.auditFrequency,
          lastAuditDate: d.lastAuditDate ? new Date(d.lastAuditDate) : null,
        }),
      );
      await this.programDeptRepository.save(depts);
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const program = await this.findOne(id);
    await this.programDeptRepository.delete({ programId: id });
    await this.scheduleRepository.delete({ programId: id });
    await this.programRepository.remove(program);
  }

  async generateSchedule(id: string, userId: string): Promise<AuditProgramSchedule[]> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['programDepartments', 'programDepartments.department'],
    });
    if (!program) throw new NotFoundException('Audit program not found');

    await this.scheduleRepository.delete({ programId: id });

    const clauses = await this.clauseRepository.find();
    const schedules: AuditProgramSchedule[] = [];

    for (const dept of program.programDepartments) {
      let frequencyMonths = dept.auditFrequency;

      if (program.riskBased) {
        const matrix = await this.frequencyMatrixRepository.findOne({
          where: { departmentId: dept.departmentId, riskLevel: String(dept.riskRanking) },
        });
        if (matrix) frequencyMonths = matrix.frequencyMonths;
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

      const assignedClauses = clauses.slice(0, Math.max(1, Math.ceil(clauses.length / monthsToSchedule.length)));

      for (let i = 0; i < monthsToSchedule.length; i++) {
        const clause = assignedClauses[i % assignedClauses.length];
        schedules.push(
          this.scheduleRepository.create({
            programId: id,
            month: monthsToSchedule[i],
            departmentId: dept.departmentId,
            clauseId: clause.id,
            status: 'planned',
          }),
        );
      }
    }

    return this.scheduleRepository.save(schedules);
  }

  async getMatrix(id: string): Promise<any> {
    const program = await this.findOne(id);
    const departments = await this.departmentRepository.find();
    const clauses = await this.clauseRepository.find();

    const audits = await this.auditRepository.find({
      where: { programId: id },
      relations: ['clauses', 'department'],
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
      relations: ['auditors', 'leadAuditor'],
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
}
