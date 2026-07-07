import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Audit } from './entities/audit.entity';
import { User } from '../users/entities/user.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { AddAuditorDto } from './dto/add-auditor.dto';
import { AddAuditeeDto } from './dto/add-auditee.dto';
import { AddClauseDto } from './dto/add-clause.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AuditParticipantsService {
  private readonly logger = new Logger(AuditParticipantsService.name);

  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    private auditTrailService: AuditTrailService,
    private notificationsService: NotificationsService,
  ) {}

  async addAuditors(id: string, dto: AddAuditorDto, userId?: string): Promise<Audit> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot modify auditors on a ${audit.status} audit`);
    }
    const auditors = await this.userRepository.findBy({ id: In(dto.auditorIds) });
    const existingIds = new Set((audit.auditors || []).map(a => a.id));
    const newAuditors = auditors.filter(a => !existingIds.has(a.id));
    if (newAuditors.length > 0) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'auditors')
        .of(audit.id)
        .add(newAuditors.map(a => a.id));

      await this.auditTrailService.log({
        entityType: 'audit',
        entityId: id,
        action: 'audit.auditors.added',
        changes: { addedAuditorIds: newAuditors.map(a => a.id) },
        metadata: { auditNumber: audit.auditNumber },
        userId,
      });

      for (const auditor of newAuditors) {
        await this.notificationsService.create({
          userId: auditor.id,
          title: 'Audit Assigned',
          message: `You have been assigned as an auditor to "${audit.auditNumber} — ${audit.title}"`,
          type: 'info',
          sourceType: 'audit',
          sourceId: id,
        }).catch(err => this.logger.warn(`Failed to send notification: ${err.message}`));
      }
    }
    return this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true, auditees: true, clauses: true },
    }) as Promise<Audit>;
  }

  async addAuditees(id: string, dto: AddAuditeeDto, userId?: string): Promise<Audit> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { auditees: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot modify auditees on a ${audit.status} audit`);
    }
    const auditees = await this.userRepository.findBy({ id: In(dto.auditeeIds) });
    const existingIds = new Set((audit.auditees || []).map(a => a.id));
    const newAuditees = auditees.filter(a => !existingIds.has(a.id));
    if (newAuditees.length > 0) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'auditees')
        .of(audit.id)
        .add(newAuditees.map(a => a.id));

      await this.auditTrailService.log({
        entityType: 'audit',
        entityId: id,
        action: 'audit.auditees.added',
        changes: { addedAuditeeIds: newAuditees.map(a => a.id) },
        metadata: { auditNumber: audit.auditNumber },
        userId,
      });
    }
    return this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true, auditees: true, clauses: true },
    }) as Promise<Audit>;
  }

  async removeAuditor(id: string, auditorId: string, userId?: string): Promise<Audit> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot modify auditors on a ${audit.status} audit`);
    }
    await this.auditRepository
      .createQueryBuilder()
      .relation(Audit, 'auditors')
      .of(id)
      .remove(auditorId);

    await this.auditTrailService.log({
      entityType: 'audit',
      entityId: id,
      action: 'audit.auditors.removed',
      changes: { removedAuditorId: auditorId },
      metadata: { auditNumber: audit.auditNumber },
      userId,
    });

    return this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true, auditees: true, clauses: true },
    }) as Promise<Audit>;
  }

  async removeAuditee(id: string, auditeeId: string, userId?: string): Promise<Audit> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { auditees: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot modify auditees on a ${audit.status} audit`);
    }
    await this.auditRepository
      .createQueryBuilder()
      .relation(Audit, 'auditees')
      .of(id)
      .remove(auditeeId);

    await this.auditTrailService.log({
      entityType: 'audit',
      entityId: id,
      action: 'audit.auditees.removed',
      changes: { removedAuditeeId: auditeeId },
      metadata: { auditNumber: audit.auditNumber },
      userId,
    });

    return this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true, auditees: true, clauses: true },
    }) as Promise<Audit>;
  }

  async addClauses(id: string, dto: AddClauseDto, userId?: string): Promise<Audit> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { clauses: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (['completed', 'closed'].includes(audit.status)) {
      throw new BadRequestException(`Cannot modify clauses on a ${audit.status} audit`);
    }
    const clauses = await this.clauseRepository.findBy({ id: In(dto.clauseIds) });
    const existingIds = new Set((audit.clauses || []).map(c => c.id));
    const newClauses = clauses.filter(c => !existingIds.has(c.id));
    if (newClauses.length > 0) {
      await this.auditRepository
        .createQueryBuilder()
        .relation(Audit, 'clauses')
        .of(audit.id)
        .add(newClauses.map(c => c.id));

      await this.auditTrailService.log({
        entityType: 'audit',
        entityId: id,
        action: 'audit.clauses.added',
        changes: { addedClauseIds: newClauses.map(c => c.id) },
        metadata: { auditNumber: audit.auditNumber },
        userId,
      });
    }
    return this.auditRepository.findOne({
      where: { id },
      relations: { auditors: true, auditees: true, clauses: true },
    }) as Promise<Audit>;
  }
}
