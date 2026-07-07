import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OhsHazard } from './entities/ohs-hazard.entity';
import { OhsIncident } from './entities/ohs-incident.entity';
import { OhsIncidentInvestigation } from './entities/ohs-incident-investigation.entity';
import {
  CreateOhsHazardDto, UpdateOhsHazardDto,
  CreateOhsIncidentDto, UpdateOhsIncidentDto,
  CreateOhsInvestigationDto, UpdateOhsInvestigationDto,
} from './dto/ohs.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class OhsService {
  constructor(
    @InjectRepository(OhsHazard)
    private hazardRepository: Repository<OhsHazard>,
    @InjectRepository(OhsIncident)
    private incidentRepository: Repository<OhsIncident>,
    @InjectRepository(OhsIncidentInvestigation)
    private investigationRepository: Repository<OhsIncidentInvestigation>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateHazardNumber(): Promise<string> {
    const last = await this.hazardRepository.createQueryBuilder('h').select('h.hazardNumber').orderBy('h.hazardNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.hazardNumber.split('-')[1], 10) + 1 : 1;
    return `HAZ-${String(nextSeq).padStart(5, '0')}`;
  }

  private async generateIncidentNumber(): Promise<string> {
    const last = await this.incidentRepository.createQueryBuilder('i').select('i.incidentNumber').orderBy('i.incidentNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.incidentNumber.split('-')[1], 10) + 1 : 1;
    return `INC-${String(nextSeq).padStart(5, '0')}`;
  }

  async createHazard(dto: CreateOhsHazardDto, userId?: string): Promise<OhsHazard> {
    const hazard = this.hazardRepository.create({ ...dto, hazardNumber: await this.generateHazardNumber() });
    const saved = await this.hazardRepository.save(hazard);

    await this.auditTrailService.log({
      entityType: 'ohs_hazard',
      entityId: saved.id,
      action: 'ohs_hazard.created',
      metadata: { title: saved.title, hazardNumber: saved.hazardNumber },
      userId,
    });

    return saved;
  }

  async findAllHazards(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.hazardRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    identifiedBy: true,
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneHazard(id: string): Promise<OhsHazard> {
    const hazard = await this.hazardRepository.findOne({ where: { id }, relations: {
    identifiedBy: true,
    department: true
} });
    if (!hazard) throw new NotFoundException(`Hazard ${id} not found`);
    return hazard;
  }

  async updateHazard(id: string, dto: UpdateOhsHazardDto, userId?: string): Promise<OhsHazard> {
    const hazard = await this.findOneHazard(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (hazard as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(hazard, dto);
    const saved = await this.hazardRepository.save(hazard);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'ohs_hazard',
        entityId: id,
        action: 'ohs_hazard.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicateHazard(id: string, name?: string, userId?: string): Promise<OhsHazard> {
    const duplicated = await duplicateEntity(this.hazardRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.hazardNumber;
      clone.status = 'identified';
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'ohs_hazard',
      entityId: duplicated.id,
      action: 'ohs_hazard.duplicated',
      metadata: { title: duplicated.title, sourceHazardId: id },
      userId,
    });

    return duplicated;
  }

  async removeHazard(id: string, userId?: string): Promise<void> {
    const hazard = await this.findOneHazard(id);
    await this.hazardRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'ohs_hazard',
      entityId: id,
      action: 'ohs_hazard.deleted',
      metadata: { title: hazard.title },
      userId,
    });
  }

  async createIncident(dto: CreateOhsIncidentDto, userId?: string): Promise<OhsIncident> {
    const incident = this.incidentRepository.create({ ...dto, incidentNumber: await this.generateIncidentNumber() });
    const saved = await this.incidentRepository.save(incident);

    await this.auditTrailService.log({
      entityType: 'ohs_incident',
      entityId: saved.id,
      action: 'ohs_incident.created',
      metadata: { title: saved.title, incidentNumber: saved.incidentNumber },
      userId,
    });

    return saved;
  }

  async findAllIncidents(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.incidentRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    reportedBy: true,
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneIncident(id: string): Promise<OhsIncident> {
    const incident = await this.incidentRepository.findOne({ where: { id }, relations: {
    reportedBy: true,
    department: true,
    investigations: {
                                            investigator: true
    }
} });
    if (!incident) throw new NotFoundException(`Incident ${id} not found`);
    return incident;
  }

  async updateIncident(id: string, dto: UpdateOhsIncidentDto, userId?: string): Promise<OhsIncident> {
    const incident = await this.findOneIncident(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (incident as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(incident, dto);
    const saved = await this.incidentRepository.save(incident);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'ohs_incident',
        entityId: id,
        action: 'ohs_incident.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicateIncident(id: string, name?: string, userId?: string): Promise<OhsIncident> {
    const duplicated = await duplicateEntity(this.incidentRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.incidentNumber;
      clone.status = 'reported';
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'ohs_incident',
      entityId: duplicated.id,
      action: 'ohs_incident.duplicated',
      metadata: { title: duplicated.title, sourceIncidentId: id },
      userId,
    });

    return duplicated;
  }

  async removeIncident(id: string, userId?: string): Promise<void> {
    const incident = await this.findOneIncident(id);
    await this.incidentRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'ohs_incident',
      entityId: id,
      action: 'ohs_incident.deleted',
      metadata: { title: incident.title },
      userId,
    });
  }

  async createInvestigation(dto: CreateOhsInvestigationDto, userId?: string): Promise<OhsIncidentInvestigation> {
    const saved = await this.investigationRepository.save(this.investigationRepository.create(dto));

    await this.auditTrailService.log({
      entityType: 'ohs_investigation',
      entityId: saved.id,
      action: 'ohs_investigation.created',
      metadata: { incidentId: dto.incidentId },
      userId,
    });

    return saved;
  }

  async updateInvestigation(id: string, dto: UpdateOhsInvestigationDto, userId?: string): Promise<OhsIncidentInvestigation> {
    const investigation = await this.investigationRepository.findOne({ where: { id } });
    if (!investigation) throw new NotFoundException(`Investigation ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (investigation as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(investigation, dto);
    const saved = await this.investigationRepository.save(investigation);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'ohs_investigation',
        entityId: id,
        action: 'ohs_investigation.updated',
        changes,
        metadata: { incidentId: saved.incidentId },
        userId,
      });
    }

    return saved;
  }

  async findInvestigations(incidentId: string): Promise<OhsIncidentInvestigation[]> {
    return this.investigationRepository.find({ where: { incidentId }, order: { createdAt: 'DESC' }, relations: {
    investigator: true
} });
  }
}
