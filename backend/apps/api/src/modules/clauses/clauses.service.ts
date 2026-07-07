import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, FindOptionsWhere } from 'typeorm';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { IsoStandard } from '../iso-standards/entities/iso-standard.entity';
import { CreateIsoClauseDto } from '../iso-standards/dto/create-iso-clause.dto';
import { UpdateIsoClauseDto } from '../iso-standards/dto/update-iso-clause.dto';
import { IsoClauseFilterDto } from '../iso-standards/dto/iso-clause-filter.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class ClausesService {
  constructor(
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(IsoStandard)
    private standardRepository: Repository<IsoStandard>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  private allowedSortFields = ['clauseNumber', 'title', 'createdAt', 'description'];

  async findAll(dto?: IsoClauseFilterDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, standardId } = dto || {};

    const qb = this.clauseRepository.createQueryBuilder('clause')
      .leftJoinAndSelect('clause.standard', 'standard');

    if (standardId) {
      qb.andWhere('clause.standardId = :standardId', { standardId });
    }

    applySearch(qb, search, ['clause.clauseNumber', 'clause.title', 'clause.description'], 'clause');

    if (sortBy) {
      if (!this.allowedSortFields.includes(sortBy)) {
        qb.addOrderBy(`clause.${sortBy}`, sortOrder || 'DESC');
      } else {
        qb.addOrderBy(`clause.${sortBy}`, sortOrder || 'DESC');
      }
    } else {
      qb.addOrderBy('clause.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<IsoClause> {
    const clause = await this.clauseRepository.findOne({
      where: { id },
      relations: { standard: true },
    });
    if (!clause) throw new NotFoundException('Clause not found');
    return clause;
  }

  async findByStandard(standardId: string): Promise<IsoClause[]> {
    const standard = await this.standardRepository.findOne({ where: { id: standardId } });
    if (!standard) throw new NotFoundException('ISO standard not found');
    return this.clauseRepository.find({
      where: { standardId },
      order: { clauseNumber: 'ASC' },
    });
  }

  async findTree(standardId: string): Promise<IsoClause[]> {
    const clauses = await this.clauseRepository.find({
      where: { standardId },
      order: { clauseNumber: 'ASC' },
    });
    return this.buildTree(clauses);
  }

  async create(standardId: string, dto: CreateIsoClauseDto, userId?: string): Promise<IsoClause> {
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

  async update(id: string, dto: UpdateIsoClauseDto, userId?: string): Promise<IsoClause> {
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

  async duplicate(id: string, userId?: string): Promise<IsoClause> {
    const clause = await this.clauseRepository.findOne({
      where: { id },
      relations: { standard: true },
    });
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

  async remove(id: string, userId?: string): Promise<void> {
    const clause = await this.clauseRepository.findOne({ where: { id } });
    if (!clause) throw new NotFoundException('Clause not found');

    const [{ ncrCount }] = await this.dataSource.query(
      `SELECT COUNT(*) as "ncrCount" FROM ncrs WHERE "clauseId" = $1`, [id],
    );
    const [{ findingCount }] = await this.dataSource.query(
      `SELECT COUNT(*) as "findingCount" FROM findings WHERE "clauseId" = $1`, [id],
    );
    const [{ obligationCount }] = await this.dataSource.query(
      `SELECT COUNT(*) as "obligationCount" FROM compliance_obligations WHERE "clauseId" = $1`, [id],
    );

    if (Number(ncrCount) > 0) throw new ConflictException(`Cannot delete clause: ${ncrCount} NCR(s) reference it`);
    if (Number(findingCount) > 0) throw new ConflictException(`Cannot delete clause: ${findingCount} finding(s) reference it`);
    if (Number(obligationCount) > 0) throw new ConflictException(`Cannot delete clause: ${obligationCount} compliance obligation(s) reference it`);

    await this.clauseRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'iso_clause',
      entityId: id,
      action: 'iso_clause.deleted',
      metadata: { clauseNumber: clause.clauseNumber, title: clause.title },
      userId,
    });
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
