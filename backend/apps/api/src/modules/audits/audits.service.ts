import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Like } from 'typeorm';
import { Audit } from './entities/audit.entity';
import { AuditAgenda } from './entities/audit-agenda.entity';
import { AuditRisk } from './entities/audit-risk.entity';
import { AuditFollowUp } from './entities/audit-follow-up.entity';
import { AuditActivityLog } from './entities/audit-activity-log.entity';
import { AuditAttachment } from './entities/audit-attachment.entity';
import { AuditCalendarEvent } from './entities/audit-calendar-event.entity';
import { AuditConflict } from './entities/audit-conflict.entity';
import { User } from '../users/entities/user.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { CreateAuditDto } from './dto/create-audit.dto';
import { UpdateAuditDto } from './dto/update-audit.dto';
import { AddAuditorDto } from './dto/add-auditor.dto';
import { AddClauseDto } from './dto/add-clause.dto';

@Injectable()
export class AuditsService {
  private readonly logger = new Logger(AuditsService.name);

  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(AuditAgenda)
    private agendaRepository: Repository<AuditAgenda>,
    @InjectRepository(AuditRisk)
    private riskRepository: Repository<AuditRisk>,
    @InjectRepository(AuditFollowUp)
    private followUpRepository: Repository<AuditFollowUp>,
    @InjectRepository(AuditActivityLog)
    private activityLogRepository: Repository<AuditActivityLog>,
    @InjectRepository(AuditAttachment)
    private attachmentRepository: Repository<AuditAttachment>,
    @InjectRepository(AuditCalendarEvent)
    private calendarRepository: Repository<AuditCalendarEvent>,
    @InjectRepository(AuditConflict)
    private conflictRepository: Repository<AuditConflict>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    private dataSource: DataSource,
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

    let auditors: User[] = [];
    let auditees: User[] = [];
    let clauses: IsoClause[] = [];

    if (dto.auditorIds?.length) {
      auditors = await this.userRepository.findBy({ id: dto.auditorIds as any });
    }
    if (dto.auditeeIds?.length) {
      auditees = await this.userRepository.findBy({ id: dto.auditeeIds as any });
    }
    if (dto.clauseIds?.length) {
      clauses = await this.clauseRepository.findBy({ id: dto.clauseIds as any });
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
    return this.findLight(saved.id);
  }

  async findAll(page = 1, limit = 10): Promise<{ data: Audit[]; total: number }> {
    const [data, total] = await this.auditRepository.findAndCount({
      relations: ['department', 'leadAuditor', 'createdBy', 'program'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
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

  async update(id: string, dto: UpdateAuditDto): Promise<Audit> {
    const audit = await this.findLight(id);
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot update a ${audit.status} audit`);
    }
    Object.assign(audit, dto);
    if (dto.startDate) audit.startDate = new Date(dto.startDate);
    if (dto.endDate) audit.endDate = new Date(dto.endDate);
    if (dto.scheduledStart) audit.scheduledStart = new Date(dto.scheduledStart);
    if (dto.scheduledEnd) audit.scheduledEnd = new Date(dto.scheduledEnd);
    await this.auditRepository.save(audit);
    return this.findLight(id);
  }

  async remove(id: string): Promise<void> {
    const audit = await this.findLight(id);
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot delete a ${audit.status} audit`);
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(Finding, { auditId: audit.id });
      await queryRunner.manager.delete(Ncr, { auditId: audit.id });
      await queryRunner.manager.delete(AuditAgenda, { auditId: audit.id });
      await queryRunner.manager.delete(AuditRisk, { auditId: audit.id });
      await queryRunner.manager.delete(AuditFollowUp, { auditId: audit.id });
      await queryRunner.manager.delete(AuditActivityLog, { auditId: audit.id });
      await queryRunner.manager.delete(AuditAttachment, { auditId: audit.id });
      await queryRunner.manager.delete(AuditCalendarEvent, { auditId: audit.id });
      await queryRunner.manager.delete(AuditConflict, { auditId: audit.id });
      await queryRunner.manager.remove(audit);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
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

    audit.status = status;
    if (status === 'completed') {
      audit.approvedById = userId;
    }
    await this.auditRepository.save(audit);
    return this.findLight(id);
  }

  async addAuditors(id: string, dto: AddAuditorDto): Promise<Audit> {
    const audit = await this.findLight(id);
    const auditors = await this.userRepository.findBy({ id: dto.auditorIds as any });
    const auditWithAuditors = await this.auditRepository.findOne({
      where: { id: audit.id },
      relations: ['auditors'],
    });
    const existingIds = new Set((auditWithAuditors?.auditors || []).map(a => a.id));
    const newAuditors = auditors.filter(a => !existingIds.has(a.id));
    if (newAuditors.length > 0) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'auditors')
        .of(audit.id)
        .add(newAuditors.map(a => a.id));
    }
    return this.findOne(id);
  }

  async addClauses(id: string, dto: AddClauseDto): Promise<Audit> {
    const audit = await this.findLight(id);
    const clauses = await this.clauseRepository.findBy({ id: dto.clauseIds as any });
    const existing = await this.auditRepository
      .createQueryBuilder()
      .relation(Audit, 'clauses')
      .of(audit.id)
      .loadMany();
    const existingIds = new Set(existing.map((c: IsoClause) => c.id));
    const newClauses = clauses.filter(c => !existingIds.has(c.id));
    if (newClauses.length > 0) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'clauses')
        .of(audit.id)
        .add(newClauses.map(c => c.id));
    }
    return this.findOne(id);
  }

  async getReport(id: string): Promise<any> {
    const audit = await this.findLight(id);

    const [findingsSummary, ncrSummary, agendas, risks] = await Promise.all([
      this.findingRepository
        .createQueryBuilder('f')
        .select('f.severity', 'severity')
        .addSelect('COUNT(f.id)', 'count')
        .addSelect("SUM(CASE WHEN f.status = 'open' THEN 1 ELSE 0 END)", 'open')
        .addSelect("SUM(CASE WHEN f.status = 'closed' THEN 1 ELSE 0 END)", 'closed')
        .where('f.auditId = :auditId', { auditId: audit.id })
        .groupBy('f.severity')
        .getRawMany(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select('n.riskLevel', 'riskLevel')
        .addSelect('COUNT(n.id)', 'count')
        .addSelect("SUM(CASE WHEN n.status = 'open' THEN 1 ELSE 0 END)", 'open')
        .addSelect("SUM(CASE WHEN n.status = 'closed' THEN 1 ELSE 0 END)", 'closed')
        .where('n.auditId = :auditId', { auditId: audit.id })
        .groupBy('n.riskLevel')
        .getRawMany(),
      this.agendaRepository.find({
        where: { auditId: audit.id },
        order: { sortOrder: 'ASC' },
      }),
      this.riskRepository.find({ where: { auditId: audit.id } }),
    ]);

    const bySeverity: Record<string, number> = {};
    let totalFindings = 0, openFindings = 0, closedFindings = 0;
    for (const f of findingsSummary) {
      bySeverity[f.severity] = parseInt(f.count, 10);
      totalFindings += parseInt(f.count, 10);
      openFindings += parseInt(f.open, 10);
      closedFindings += parseInt(f.closed, 10);
    }

    const byRiskLevel: Record<string, number> = {};
    let totalNcrs = 0, openNcrs = 0, closedNcrs = 0;
    for (const n of ncrSummary) {
      byRiskLevel[n.riskLevel] = parseInt(n.count, 10);
      totalNcrs += parseInt(n.count, 10);
      openNcrs += parseInt(n.open, 10);
      closedNcrs += parseInt(n.closed, 10);
    }

    return {
      audit: {
        id: audit.id,
        auditNumber: audit.auditNumber,
        title: audit.title,
        auditType: audit.auditType,
        status: audit.status,
        scope: audit.scope,
        startDate: audit.startDate,
        endDate: audit.endDate,
        department: audit.department?.name,
        leadAuditor: audit.leadAuditor ? `${audit.leadAuditor.firstName} ${audit.leadAuditor.lastName}` : null,
      },
      findings: { total: totalFindings, bySeverity, open: openFindings, closed: closedFindings },
      ncrs: { total: totalNcrs, byRiskLevel, open: openNcrs, closed: closedNcrs },
      agendaItems: agendas,
      risks,
    };
  }

  async addAgenda(id: string, dto: Partial<AuditAgenda>): Promise<AuditAgenda> {
    await this.findLight(id);
    const agenda = this.agendaRepository.create({ ...dto, auditId: id });
    return this.agendaRepository.save(agenda);
  }

  async updateAgenda(auditId: string, agendaId: string, dto: Partial<AuditAgenda>): Promise<AuditAgenda> {
    const agenda = await this.agendaRepository.findOne({ where: { id: agendaId, auditId } });
    if (!agenda) throw new NotFoundException('Agenda item not found');
    Object.assign(agenda, dto);
    return this.agendaRepository.save(agenda);
  }

  async removeAgenda(auditId: string, agendaId: string): Promise<void> {
    const agenda = await this.agendaRepository.findOne({ where: { id: agendaId, auditId } });
    if (!agenda) throw new NotFoundException('Agenda item not found');
    await this.agendaRepository.remove(agenda);
  }

  async addRisk(id: string, dto: Partial<AuditRisk>): Promise<AuditRisk> {
    await this.findLight(id);
    const risk = this.riskRepository.create({ ...dto, auditId: id });
    return this.riskRepository.save(risk);
  }

  async updateRisk(auditId: string, riskId: string, dto: Partial<AuditRisk>): Promise<AuditRisk> {
    const risk = await this.riskRepository.findOne({ where: { id: riskId, auditId } });
    if (!risk) throw new NotFoundException('Risk not found');
    Object.assign(risk, dto);
    return this.riskRepository.save(risk);
  }

  async removeRisk(auditId: string, riskId: string): Promise<void> {
    const risk = await this.riskRepository.findOne({ where: { id: riskId, auditId } });
    if (!risk) throw new NotFoundException('Risk not found');
    await this.riskRepository.remove(risk);
  }

  async addFollowUp(id: string, dto: Partial<AuditFollowUp>): Promise<AuditFollowUp> {
    await this.findLight(id);
    const fu = this.followUpRepository.create({ ...dto, auditId: id });
    return this.followUpRepository.save(fu);
  }

  async getFollowUps(id: string, page = 1, limit = 20): Promise<{ data: AuditFollowUp[]; total: number }> {
    const [data, total] = await this.followUpRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async updateFollowUp(auditId: string, followUpId: string, dto: Partial<AuditFollowUp>): Promise<AuditFollowUp> {
    const fu = await this.followUpRepository.findOne({ where: { id: followUpId, auditId } });
    if (!fu) throw new NotFoundException('Follow-up not found');
    Object.assign(fu, dto);
    return this.followUpRepository.save(fu);
  }

  async removeFollowUp(auditId: string, followUpId: string): Promise<void> {
    const fu = await this.followUpRepository.findOne({ where: { id: followUpId, auditId } });
    if (!fu) throw new NotFoundException('Follow-up not found');
    await this.followUpRepository.remove(fu);
  }

  async addActivityLog(id: string, dto: Partial<AuditActivityLog>): Promise<AuditActivityLog> {
    await this.findLight(id);
    const log = this.activityLogRepository.create({ ...dto, auditId: id });
    return this.activityLogRepository.save(log);
  }

  async getActivityLogs(id: string, page = 1, limit = 50): Promise<{ data: AuditActivityLog[]; total: number }> {
    const [data, total] = await this.activityLogRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async addAttachment(id: string, dto: Partial<AuditAttachment>): Promise<AuditAttachment> {
    await this.findLight(id);
    const att = this.attachmentRepository.create({ ...dto, auditId: id });
    return this.attachmentRepository.save(att);
  }

  async getAttachments(id: string, page = 1, limit = 20): Promise<{ data: AuditAttachment[]; total: number }> {
    const [data, total] = await this.attachmentRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const sanitized = data.map((att) => {
      const { filePath: _, ...rest } = att as any;
      return rest;
    });
    return { data: sanitized as AuditAttachment[], total };
  }

  async removeAttachment(auditId: string, attachmentId: string): Promise<void> {
    const att = await this.attachmentRepository.findOne({ where: { id: attachmentId, auditId } });
    if (!att) throw new NotFoundException('Attachment not found');
    await this.attachmentRepository.remove(att);
  }
}
