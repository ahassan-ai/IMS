import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In, MoreThan, LessThan, FindOptionsWhere } from 'typeorm';
import { Audit } from './entities/audit.entity';
import { AuditProgram } from '../audit-program/entities/audit-program.entity';
import { Auditor } from '../auditors/entities/auditor.entity';
import { User } from '../users/entities/user.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { CreateAuditDto } from './dto/create-audit.dto';
import { UpdateAuditDto } from './dto/update-audit.dto';
import { AuditFilterDto } from './dto/audit-filter.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { PaginatedResult, PaginationMode } from '../../common/dto/pagination.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { buildWhere, applySearch } from '../../common/utils/filter-builder';
import { cursorPaginate } from '../../common/utils/cursor-pagination';

@Injectable()
export class AuditsService {
  private readonly logger = new Logger(AuditsService.name);

  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(AuditProgram)
    private programRepository: Repository<AuditProgram>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
    private notificationsService: NotificationsService,
  ) {}

  async generateAuditNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const query = `
      SELECT "auditNumber" FROM audits
      WHERE "auditNumber" LIKE $1
      ORDER BY "createdAt" DESC
      LIMIT 1
      FOR UPDATE
    `;
    const lastAudit = await this.auditRepository.query(query, [`AUD-${year}-%`]);
    let nextNum = 1;
    if (lastAudit.length > 0) {
      const parts = lastAudit[0].auditNumber.split('-');
      nextNum = parseInt(parts[2], 10) + 1;
    }
    return `AUD-${year}-${String(nextNum).padStart(4, '0')}`;
  }

  async create(dto: CreateAuditDto, userId: string): Promise<Audit> {
    const auditNumber = await this.generateAuditNumber();

    if (dto.programId) {
      const program = await this.programRepository.findOne({ where: { id: dto.programId } });
      if (!program) throw new NotFoundException('Audit program not found');
      if (program.status !== 'active') throw new BadRequestException('Audit program must be active to create audits');
    }

    let auditors: User[] = [];
    let auditees: User[] = [];
    let clauses: IsoClause[] = [];

    if (dto.auditorIds?.length) {
      auditors = await this.userRepository.findBy({ id: In(dto.auditorIds) });
    }
    if (dto.auditeeIds?.length) {
      auditees = await this.userRepository.findBy({ id: In(dto.auditeeIds) });
    }
    if (dto.clauseIds?.length) {
      clauses = await this.clauseRepository.findBy({ id: In(dto.clauseIds) });
    }

    const audit = this.auditRepository.create({
      ...dto,
      auditNumber,
      status: 'draft',
      createdById: userId,
      auditors,
      auditees,
      clauses,
      startDate: dto.startDate ? new Date(dto.startDate) : null,
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      scheduledStart: dto.scheduledStart ? new Date(dto.scheduledStart) : null,
      scheduledEnd: dto.scheduledEnd ? new Date(dto.scheduledEnd) : null,
    });

    const saved = await this.auditRepository.save(audit);

    await this.auditTrailService.log({
      entityType: 'audit',
      entityId: saved.id,
      action: 'audit.created',
      metadata: { auditNumber: saved.auditNumber, title: saved.title, auditType: saved.auditType },
      userId,
    });

    return this.findLight(saved.id);
  }

  async findAll(filterDto?: AuditFilterDto): Promise<PaginatedResult<Audit>> {
    const { page, limit, sortBy, sortOrder, search, mode, cursor, ...filters } = filterDto || {};
    const l = Math.min(limit || 10, 100);

    const where = buildWhere<Audit>(filters, {
      exactFields: ['status', 'auditType', 'riskLevel'],
      arrayFields: ['departmentId', 'siteId', 'projectId', 'programId'],
      dateRangeFields: [{ field: 'startDate', startKey: 'startDateFrom', endKey: 'startDateTo' }],
    });

    if (mode === PaginationMode.CURSOR) {
      const qb = this.auditRepository
        .createQueryBuilder('entity')
        .leftJoinAndSelect('entity.department', 'department')
        .leftJoinAndSelect('entity.leadAuditor', 'leadAuditor')
        .leftJoinAndSelect('entity.createdBy', 'createdBy')
        .leftJoinAndSelect('entity.program', 'program');

      Object.entries(where).forEach(([key, value]) => {
        qb.andWhere(`entity.${key} = :${key}`, { [key]: value });
      });

      applySearch(qb, search, ['auditNumber', 'title', 'scope', 'objectives'], 'entity');

      const sortField = sortBy || 'createdAt';
      return cursorPaginate(qb, {
        cursor,
        limit: l,
        order: (sortOrder || 'DESC') as 'ASC' | 'DESC',
        sortField,
      }).then(result => ({
        data: result.data,
        meta: {
          total: 0,
          page: 0,
          limit: l,
          totalPages: 0,
          mode: PaginationMode.CURSOR,
          hasNextPage: result.hasMore,
          nextCursor: result.nextCursor || undefined,
        },
      }));
    }

    const p = page || 1;

    const qb = this.auditRepository
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.department', 'department')
      .leftJoinAndSelect('audit.leadAuditor', 'leadAuditor')
      .leftJoinAndSelect('audit.createdBy', 'createdBy')
      .leftJoinAndSelect('audit.program', 'program');

    Object.entries(where).forEach(([key, value]) => {
      qb.andWhere(`audit.${key} = :${key}`, { [key]: value });
    });

    const allowedSortFields = ['auditNumber', 'title', 'status', 'auditType', 'startDate', 'endDate', 'createdAt', 'riskLevel', 'scope'];
    applySearch(qb, search, ['auditNumber', 'title', 'scope', 'objectives'], 'audit');

    if (sortBy) {
      if (!allowedSortFields.includes(sortBy)) {
        throw new BadRequestException(`Invalid sort field: ${sortBy}`);
      }
      qb.addOrderBy(`audit.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.addOrderBy('audit.createdAt', 'DESC');
    }
    qb.skip((p - 1) * l).take(l);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, p, l);
  }

  async findLight(id: string): Promise<Audit> {
    return this.findAuditByParam(id, ['department', 'leadAuditor', 'createdBy', 'approvedBy', 'program']);
  }

  async findOne(id: string): Promise<Audit> {
    return this.findAuditByParam(id, [
      'department', 'project', 'site', 'leadAuditor', 'createdBy', 'approvedBy',
      'auditors', 'auditees', 'clauses', 'program',
      'agendas', 'risks', 'calendarEvents', 'findings', 'ncrs',
    ]);
  }

  private async findAuditByParam(id: string, relations: string[]): Promise<Audit> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const query = this.auditRepository.createQueryBuilder('audit');

    if (uuidRegex.test(id)) {
      query.where('audit.id = :id OR audit.auditNumber = :idText', { id, idText: id });
    } else {
      query.where('audit.auditNumber = :id', { id });
    }

    for (const relation of relations) {
      query.leftJoinAndSelect(`audit.${relation}`, relation);
    }

    const audit = await query.getOne();
    if (!audit) throw new NotFoundException('Audit not found');
    return audit;
  }

  async update(id: string, dto: UpdateAuditDto, userId: string): Promise<Audit> {
    const audit = await this.findLight(id);
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot update a ${audit.status} audit`);
    }
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (audit as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(audit, dto);
    if (dto.startDate) audit.startDate = new Date(dto.startDate);
    if (dto.endDate) audit.endDate = new Date(dto.endDate);
    if (dto.scheduledStart) audit.scheduledStart = new Date(dto.scheduledStart);
    if (dto.scheduledEnd) audit.scheduledEnd = new Date(dto.scheduledEnd);
    await this.auditRepository.save(audit);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'audit',
        entityId: id,
        action: 'audit.updated',
        changes,
        metadata: { auditNumber: audit.auditNumber },
        userId,
      });
    }

    return this.findLight(id);
  }

  async remove(id: string, userId?: string): Promise<void> {
    const audit = await this.findLight(id);
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot delete a ${audit.status} audit`);
    }
    await this.auditRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'audit',
      entityId: id,
      action: 'audit.deleted',
      metadata: { auditNumber: audit.auditNumber, title: audit.title, status: audit.status },
      userId,
    });
  }

  async updateStatus(id: string, status: string, userId: string): Promise<Audit> {
    const audit = await this.findOne(id);
    const validTransitions: Record<string, string[]> = {
      draft: ['planned', 'cancelled'],
      planned: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'on_hold', 'cancelled'],
      on_hold: ['in_progress', 'cancelled'],
      completed: ['closed'],
    };
    const allowed = validTransitions[audit.status];
    if (!allowed || !allowed.includes(status)) {
      throw new BadRequestException(`Cannot transition from ${audit.status} to ${status}`);
    }

    if (status === 'planned') {
      if (!audit.leadAuditorId) {
        throw new BadRequestException('Cannot start planning without a lead auditor');
      }
      if (!audit.scheduledStart || !audit.scheduledEnd) {
        throw new BadRequestException('Cannot start planning without scheduled dates');
      }
      if (!audit.clauses || audit.clauses.length === 0) {
        throw new BadRequestException('Cannot start planning without at least one clause');
      }
    }

    if (status === 'in_progress') {
      if (!audit.auditors || audit.auditors.length === 0) {
        throw new BadRequestException('Cannot start audit without at least one auditor');
      }
      if (!audit.leadAuditorId) {
        throw new BadRequestException('Cannot start audit without a lead auditor');
      }
    }

    if (status === 'completed') {
      const openFindings = await this.findingRepository.count({
        where: { auditId: audit.id, status: 'open' },
      });
      if (openFindings > 0) {
        throw new BadRequestException(`Cannot complete audit with ${openFindings} open finding(s)`);
      }
    }

    const previousStatus = audit.status;
    audit.status = status;
    if (status === 'completed') {
      audit.approvedById = userId;
      const auditorRepo = this.dataSource.getRepository(Auditor);
      const auditors = audit.auditors || [];
      for (const user of auditors) {
        const auditorProfile = await auditorRepo.findOne({
          where: { userId: user.id },
        });
        if (auditorProfile) {
          await auditorRepo.increment({ id: auditorProfile.id }, 'auditCount', 1);
          await auditorRepo.update(auditorProfile.id, { lastAuditDate: new Date() });
        }
      }
    }
    await this.auditRepository.save(audit);

    await this.auditTrailService.log({
      entityType: 'audit',
      entityId: id,
      action: `audit.status.${status}`,
      changes: { status: { from: previousStatus, to: status } },
      metadata: { auditNumber: audit.auditNumber, title: audit.title },
      userId,
    });

    const statusLabels: Record<string, string> = {
      planned: 'Planned', in_progress: 'In Progress', completed: 'Completed',
      closed: 'Closed', cancelled: 'Cancelled', on_hold: 'On Hold',
    };
    const notifyUserIds: string[] = [];
    if (audit.leadAuditorId) notifyUserIds.push(audit.leadAuditorId);
    if (audit.auditors?.length) notifyUserIds.push(...audit.auditors.map(a => a.id));

    if (notifyUserIds.length > 0) {
      const uniqueIds = [...new Set(notifyUserIds)];
      for (const targetUserId of uniqueIds) {
        await this.notificationsService.create({
          userId: targetUserId,
          title: `Audit ${statusLabels[status] || status}`,
          message: `Audit "${audit.auditNumber} — ${audit.title}" status changed to ${statusLabels[status] || status}`,
          type: 'info',
          sourceType: 'audit',
          sourceId: id,
        }).catch(err => this.logger.warn(`Failed to send notification: ${err.message}`));
      }
    }

    return this.findLight(id);
  }

  async duplicate(id: string, userId: string, name?: string): Promise<Audit> {
    const original = await this.findOne(id);
    const auditNumber = await this.generateAuditNumber();
    const newAudit = this.auditRepository.create({
      title: name || `${original.title} (Copy)`,
      auditType: original.auditType,
      scope: original.scope,
      objectives: original.objectives,
      criteria: original.criteria,
      departmentId: original.departmentId,
      processId: original.processId,
      projectId: original.projectId,
      siteId: original.siteId,
      riskLevel: original.riskLevel,
      programId: original.programId,
      isRecurring: false,
      status: 'draft',
      auditNumber,
      createdById: userId,
    });
    const saved = await this.auditRepository.save(newAudit);
    if (original.auditors?.length) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'auditors')
        .of(saved.id)
        .add(original.auditors.map(a => a.id));
    }
    if (original.auditees?.length) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'auditees')
        .of(saved.id)
        .add(original.auditees.map(a => a.id));
    }
    if (original.clauses?.length) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'clauses')
        .of(saved.id)
        .add(original.clauses.map(c => c.id));
    }
    return this.findLight(saved.id);
  }

  async generateRecurringAudits(userId?: string): Promise<Audit[]> {
    const completedRecurring = await this.auditRepository.find({
      where: { isRecurring: true, status: 'completed' },
      relations: {
    auditors: true,
    auditees: true,
    clauses: true,
    program: true
},
    });

    const created: Audit[] = [];

    for (const audit of completedRecurring) {
      if (!audit.recurrenceRule) continue;
      const intervalDays = parseInt(audit.recurrenceRule, 10);
      if (isNaN(intervalDays) || intervalDays <= 0) continue;

      const endDate = audit.endDate ? new Date(audit.endDate) : new Date();
      const nextDate = new Date(endDate);
      nextDate.setDate(nextDate.getDate() + intervalDays);

      const existingRecurrence = await this.auditRepository.findOne({
        where: { parentAuditId: audit.id, status: In(['draft', 'planned', 'in_progress', 'on_hold']) },
      });
      if (existingRecurrence) continue;

      const auditNumber = await this.generateAuditNumber();
      const nextEndDate = new Date(nextDate);
      nextEndDate.setDate(nextEndDate.getDate() + Math.ceil(intervalDays * 0.5));

      const newAudit = this.auditRepository.create({
        title: audit.title,
        auditType: audit.auditType,
        scope: audit.scope,
        objectives: audit.objectives,
        criteria: audit.criteria,
        departmentId: audit.departmentId,
        processId: audit.processId,
        projectId: audit.projectId,
        siteId: audit.siteId,
        riskLevel: audit.riskLevel,
        programId: audit.programId,
        isRecurring: true,
        recurrenceRule: audit.recurrenceRule,
        parentAuditId: audit.id,
        status: 'draft',
        auditNumber,
        createdById: userId || audit.createdById,
        scheduledStart: nextDate,
        scheduledEnd: nextEndDate,
        startDate: nextDate.toISOString().split('T')[0],
        endDate: nextEndDate.toISOString().split('T')[0],
      });

      const saved = await this.auditRepository.save(newAudit);

      if (audit.auditors?.length) {
        await this.auditRepository
          .createQueryBuilder()
          .relation(Audit, 'auditors')
          .of(saved.id)
          .add(audit.auditors.map(a => a.id));
      }
      if (audit.auditees?.length) {
        await this.auditRepository
          .createQueryBuilder()
          .relation(Audit, 'auditees')
          .of(saved.id)
          .add(audit.auditees.map(a => a.id));
      }
      if (audit.clauses?.length) {
        await this.auditRepository
          .createQueryBuilder()
          .relation(Audit, 'clauses')
          .of(saved.id)
          .add(audit.clauses.map(c => c.id));
      }

      await this.auditTrailService.log({
        entityType: 'audit',
        entityId: saved.id,
        action: 'audit.recurrence.generated',
        metadata: { parentAuditId: audit.id, parentAuditNumber: audit.auditNumber, auditNumber: saved.auditNumber },
        userId,
      });

      created.push(saved);
    }

    return created;
  }

  async getStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    upcoming: number;
    overdue: number;
  }> {
    const [byStatusRaw, byTypeRaw, upcoming, overdue] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('a')
        .select('a.status', 'status')
        .addSelect('COUNT(a.id)', 'count')
        .groupBy('a.status')
        .getRawMany(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('a.auditType', 'auditType')
        .addSelect('COUNT(a.id)', 'count')
        .groupBy('a.auditType')
        .getRawMany(),
      this.auditRepository.count({
        where: { status: In(['planned', 'in_progress']), scheduledStart: MoreThan(new Date()) },
      }),
      this.auditRepository.count({
        where: { status: 'in_progress', scheduledEnd: LessThan(new Date()) },
      }),
    ]);
    const byStatus: Record<string, number> = {};
    for (const r of byStatusRaw) byStatus[r.status] = parseInt(r.count, 10);
    const byType: Record<string, number> = {};
    for (const r of byTypeRaw) byType[r.auditType] = parseInt(r.count, 10);
    const total = Object.values(byStatus).reduce((s, c) => s + c, 0);
    return { total, byStatus, byType, upcoming, overdue };
  }
}
