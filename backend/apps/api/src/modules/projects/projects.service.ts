import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Project } from './entities/project.entity';
import { Audit } from '../audits/entities/audit.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateProjectDto, userId?: string): Promise<Project> {
    const project = this.projectRepository.create(dto);
    const saved = await this.projectRepository.save(project);

    await this.auditTrailService.log({
      entityType: 'project',
      entityId: saved.id,
      action: 'project.created',
      metadata: { name: saved.name, code: saved.code },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search } = paginationDto || {};
    const qb: SelectQueryBuilder<Project> = this.projectRepository.createQueryBuilder('project')
      .leftJoinAndSelect('project.site', 'site')
      .leftJoinAndSelect('project.department', 'department');

    applySearch(qb, search, ['project.name', 'project.code']);
    if (sortBy) {
      qb.orderBy(`project.${sortBy}`, sortOrder);
    } else {
      qb.orderBy('project.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(Math.min(limit, 100));

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectRepository.findOne({ where: { id }, relations: {
    site: true,
    department: true
} });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(id: string, dto: UpdateProjectDto, userId?: string): Promise<Project> {
    const project = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (project as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(project, dto);
    const saved = await this.projectRepository.save(project);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'project',
        entityId: id,
        action: 'project.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }

    return saved;
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<Project> {
    const duplicated = await duplicateEntity(this.projectRepository, id, (clone) => {
      if (name) clone.name = name;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'project',
      entityId: duplicated.id,
      action: 'project.duplicated',
      metadata: { name: duplicated.name, sourceProjectId: id },
      userId,
    });

    return duplicated;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const project = await this.findOne(id);
    await this.projectRepository.manager.update(Audit, { projectId: id }, { projectId: null as unknown as string });
    await this.projectRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'project',
      entityId: id,
      action: 'project.deleted',
      metadata: { name: project.name },
      userId,
    });
  }
}
