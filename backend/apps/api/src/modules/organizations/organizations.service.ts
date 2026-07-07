import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateOrganizationDto, userId?: string): Promise<Organization> {
    const organization = this.organizationRepository.create(dto);
    const saved = await this.organizationRepository.save(organization);
    await this.auditTrailService.log({
      entityType: 'organization',
      entityId: saved.id,
      action: 'organization.created',
      metadata: { name: saved.name, code: saved.code },
      userId,
    });
    return saved;
  }

  async findAll(): Promise<Organization[]> {
    return this.organizationRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { id },
    });
    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }

  async findByCode(code: string): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { code },
    });
    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }

  async update(id: string, dto: UpdateOrganizationDto, userId?: string): Promise<Organization> {
    const organization = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (organization as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(organization, dto);
    const saved = await this.organizationRepository.save(organization);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'organization',
        entityId: id,
        action: 'organization.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const organization = await this.findOne(id);
    await this.organizationRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'organization',
      entityId: id,
      action: 'organization.deleted',
      metadata: { name: organization.name, code: organization.code },
      userId,
    });
  }

  async getActive(): Promise<Organization[]> {
    return this.organizationRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }
}