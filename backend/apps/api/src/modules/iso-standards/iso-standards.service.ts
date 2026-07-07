import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { IsoStandard } from './entities/iso-standard.entity';
import { IsoClause } from './entities/iso-clause.entity';
import { CreateIsoStandardDto } from './dto/create-iso-standard.dto';
import { UpdateIsoStandardDto } from './dto/update-iso-standard.dto';
import { CreateIsoClauseDto } from './dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from './dto/update-iso-clause.dto';
import { IsoStandardFilterDto } from './dto/iso-standard-filter.dto';
import { IsoClauseFilterDto } from './dto/iso-clause-filter.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class IsoStandardsService {
  constructor(
    @InjectRepository(IsoStandard)
    private standardRepository: Repository<IsoStandard>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateIsoStandardDto, userId?: string): Promise<IsoStandard> {
    const standard = this.standardRepository.create(dto);
    const saved = await this.standardRepository.save(standard);
    await this.auditTrailService.log({
      entityType: 'iso_standard',
      entityId: saved.id,
      action: 'iso_standard.created',
      metadata: { name: saved.name, code: saved.code },
      userId,
    });
    return saved;
  }

  private allowedStandardSortFields = ['name', 'code', 'version', 'status', 'createdAt', 'description'];
  private allowedClauseSortFields = ['clauseNumber', 'title', 'createdAt', 'description'];

  async findAll(dto?: IsoStandardFilterDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, status, version } = dto || {};

    const qb = this.standardRepository.createQueryBuilder('standard');

    applySearch(qb, search, ['standard.name', 'standard.code', 'standard.description'], 'standard');

    if (status) {
      qb.andWhere('standard.status = :status', { status });
    }

    if (version) {
      qb.andWhere('standard.version = :version', { version });
    }

    if (sortBy) {
      if (!this.allowedStandardSortFields.includes(sortBy)) {
        throw new BadRequestException(`Invalid sort field: ${sortBy}`);
      }
      qb.addOrderBy(`standard.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.addOrderBy('standard.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<IsoStandard> {
    const standard = await this.standardRepository.findOne({ where: { id } });
    if (!standard) throw new NotFoundException('ISO standard not found');
    return standard;
  }

  async findOneWithClauses(id: string): Promise<IsoStandard> {
    const standard = await this.standardRepository.findOne({
      where: { id },
      relations: {
    clauses: true
},
    });
    if (!standard) throw new NotFoundException('ISO standard not found');
    return standard;
  }

  async update(id: string, dto: UpdateIsoStandardDto, userId?: string): Promise<IsoStandard> {
    const standard = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (standard as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(standard, dto);
    const saved = await this.standardRepository.save(standard);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'iso_standard',
        entityId: id,
        action: 'iso_standard.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const standard = await this.findOne(id);
    await this.standardRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'iso_standard',
      entityId: id,
      action: 'iso_standard.deleted',
      metadata: { name: standard.name, code: standard.code },
      userId,
    });
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<IsoStandard> {
    const duplicated = await duplicateEntity(this.standardRepository, id, (clone) => {
      if (name) clone.name = name;
      return clone;
    });
    await this.auditTrailService.log({
      entityType: 'iso_standard',
      entityId: duplicated.id,
      action: 'iso_standard.duplicated',
      metadata: { name: duplicated.name, sourceId: id },
      userId,
    });
    return duplicated;
  }

  async addClause(standardId: string, dto: CreateIsoClauseDto, userId?: string): Promise<IsoClause> {
    const standard = await this.standardRepository.findOne({ where: { id: standardId } });
    if (!standard) throw new NotFoundException('ISO standard not found');
    const clause = this.clauseRepository.create({ ...dto, standardId });
    const saved = await this.clauseRepository.save(clause);
    await this.auditTrailService.log({
      entityType: 'iso_clause',
      entityId: saved.id,
      action: 'iso_clause.created',
      metadata: { standardId, clauseNumber: saved.clauseNumber, title: saved.title },
      userId,
    });
    return saved;
  }

  async updateClause(id: string, dto: UpdateIsoClauseDto, userId?: string): Promise<IsoClause> {
    const clause = await this.clauseRepository.findOne({ where: { id } });
    if (!clause) throw new NotFoundException('Clause not found');
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (clause as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(clause, dto);
    const saved = await this.clauseRepository.save(clause);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'iso_clause',
        entityId: id,
        action: 'iso_clause.updated',
        changes,
        metadata: { clauseNumber: saved.clauseNumber, title: saved.title },
        userId,
      });
    }
    return saved;
  }

  async duplicateClause(id: string, userId?: string): Promise<IsoClause> {
    const clause = await this.clauseRepository.findOne({ where: { id }, relations: {
    standard: true
} });
    if (!clause) throw new NotFoundException('Clause not found');
    const clone = this.clauseRepository.create({
      standardId: clause.standardId,
      clauseNumber: `${clause.clauseNumber} (copy)`,
      title: clause.title,
      description: clause.description,
      parentId: clause.parentId,
    });
    const saved = await this.clauseRepository.save(clone);
    await this.auditTrailService.log({
      entityType: 'iso_clause',
      entityId: saved.id,
      action: 'iso_clause.duplicated',
      metadata: { standardId: clause.standardId, clauseNumber: saved.clauseNumber, sourceId: id },
      userId,
    });
    return saved;
  }

  async updateStatus(id: string, status: string, userId?: string): Promise<IsoStandard> {
    const standard = await this.findOne(id);
    const oldStatus = standard.status;
    standard.status = status;
    const saved = await this.standardRepository.save(standard);
    await this.auditTrailService.log({
      entityType: 'iso_standard',
      entityId: id,
      action: 'iso_standard.status_changed',
      changes: { status: { from: oldStatus, to: status } },
      metadata: { name: saved.name },
      userId,
    });
    return saved;
  }

  async removeClause(id: string, userId?: string): Promise<void> {
    const clause = await this.clauseRepository.findOne({ where: { id } });
    if (!clause) throw new NotFoundException('Clause not found');
    await this.clauseRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'iso_clause',
      entityId: id,
      action: 'iso_clause.deleted',
      metadata: { clauseNumber: clause.clauseNumber, title: clause.title },
      userId,
    });
  }

  async findAllClauses(dto?: IsoClauseFilterDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, standardId } = dto || {};

    const qb = this.clauseRepository.createQueryBuilder('clause').leftJoinAndSelect('clause.standard', 'standard');

    if (standardId) {
      qb.andWhere('clause.standardId = :standardId', { standardId });
    }

    applySearch(qb, search, ['clause.clauseNumber', 'clause.title', 'clause.description'], 'clause');

    if (sortBy) {
      if (!this.allowedClauseSortFields.includes(sortBy)) {
        throw new BadRequestException(`Invalid sort field: ${sortBy}`);
      }
      qb.addOrderBy(`clause.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.addOrderBy('clause.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findClauseTree(standardId: string): Promise<IsoClause[]> {
    const clauses = await this.clauseRepository.find({
      where: { standardId },
      order: { clauseNumber: 'ASC' },
    });
    return this.buildTree(clauses);
  }

  private buildTree(clauses: IsoClause[]): IsoClause[] {
    const map = new Map<string, IsoClause>();
    const roots: IsoClause[] = [];

    for (const clause of clauses) {
      map.set(clause.id, { ...clause, children: [] });
    }
    for (const clause of clauses) {
      if (clause.parentId && map.has(clause.parentId)) {
        map.get(clause.parentId)!.children!.push(map.get(clause.id)!);
      } else if (!clause.parentId) {
        roots.push(map.get(clause.id)!);
      }
    }
    return roots;
  }
}
