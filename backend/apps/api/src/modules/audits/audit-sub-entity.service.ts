import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAgenda } from './entities/audit-agenda.entity';
import { AuditRisk } from './entities/audit-risk.entity';
import { AuditFollowUp } from './entities/audit-follow-up.entity';
import { AuditActivityLog } from './entities/audit-activity-log.entity';
import { AuditAttachment } from './entities/audit-attachment.entity';
import { Audit } from './entities/audit.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class AuditSubEntityService {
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
  ) {}

  private async findAudit(id: string) {
    const audit = await this.auditRepository.findOne({ where: { id } });
    if (!audit) throw new NotFoundException('Audit not found');
    return audit;
  }

  async getAgendas(id: string, page = 1, limit = 50): Promise<PaginatedResult<AuditAgenda>> {
    await this.findAudit(id);
    const [data, total] = await this.agendaRepository.findAndCount({
      where: { auditId: id },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async addAgenda(id: string, dto: Partial<AuditAgenda>): Promise<AuditAgenda> {
    await this.findAudit(id);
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
    await this.findAudit(id);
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
    await this.findAudit(id);
    const fu = this.followUpRepository.create({ ...dto, auditId: id });
    return this.followUpRepository.save(fu);
  }

  async getFollowUps(id: string, page = 1, limit = 20): Promise<PaginatedResult<AuditFollowUp>> {
    const [data, total] = await this.followUpRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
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
    await this.findAudit(id);
    const log = this.activityLogRepository.create({ ...dto, auditId: id });
    return this.activityLogRepository.save(log);
  }

  async getActivityLogs(id: string, page = 1, limit = 50): Promise<PaginatedResult<AuditActivityLog>> {
    const [data, total] = await this.activityLogRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async addAttachment(id: string, dto: Partial<AuditAttachment>): Promise<AuditAttachment> {
    await this.findAudit(id);
    const att = this.attachmentRepository.create({ ...dto, auditId: id });
    return this.attachmentRepository.save(att);
  }

  async getAttachments(id: string, page = 1, limit = 20): Promise<PaginatedResult<AuditAttachment>> {
    const [data, total] = await this.attachmentRepository.findAndCount({
      where: { auditId: id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const sanitized = data.map((att) => {
      const { filePath: _, ...rest } = att;
      return rest;
    });
    return PaginatedResult.from(sanitized as unknown as AuditAttachment[], total, page, limit);
  }

  async removeAttachment(auditId: string, attachmentId: string): Promise<void> {
    const att = await this.attachmentRepository.findOne({ where: { id: attachmentId, auditId } });
    if (!att) throw new NotFoundException('Attachment not found');
    await this.attachmentRepository.remove(att);
  }
}
