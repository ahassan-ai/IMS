import { Injectable, NotFoundException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Finding } from './entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { Document } from '../documents/entities/document.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { CreateFindingDto } from './dto/create-finding.dto';
import { UpdateFindingDto } from './dto/update-finding.dto';
import { FindingFilterDto } from './dto/finding-filter.dto';
import { buildWhere, applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult, PaginationMode } from '../../common/dto/pagination.dto';
import { cursorPaginate } from '../../common/utils/cursor-pagination';

@Injectable()
export class FindingsService {
  private readonly logger = new Logger(FindingsService.name);

  constructor(
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateFindingDto, userId: string): Promise<Finding> {
    const audit = await this.auditRepository.findOne({ where: { id: dto.auditId } });
    if (!audit) throw new NotFoundException('Audit not found');

    const clause = await this.clauseRepository.findOne({ where: { id: dto.clauseId } });
    if (!clause) throw new NotFoundException('ISO clause not found');

    const department = await this.departmentRepository.findOne({ where: { id: dto.departmentId } });
    if (!department) throw new NotFoundException('Department not found');

    const responsibleUser = await this.userRepository.findOne({ where: { id: dto.responsibleUserId } });
    if (!responsibleUser) throw new NotFoundException('Responsible user not found');

    if (dto.documentId) {
      const document = await this.documentRepository.findOne({ where: { id: dto.documentId } });
      if (!document) throw new NotFoundException('Document not found');
    }

    const findingNumber = await this.generateFindingNumber();

    const finding = this.findingRepository.create({
      ...dto,
      findingNumber,
      status: 'open',
      createdById: userId,
      dueDate: new Date(dto.dueDate),
    });

    const saved = await this.findingRepository.save(finding);

    await this.auditTrailService.log({
      entityType: 'finding',
      entityId: saved.id,
      action: 'finding.created',
      metadata: { findingNumber: saved.findingNumber, auditId: dto.auditId, severity: dto.severity },
      userId,
    });

    return saved;
  }

  async findAll(filterDto?: FindingFilterDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search, mode, cursor, ...filters } = filterDto || {};
    const l = Math.min(limit || 10, 100);
    const where = buildWhere<Finding>(filters, {
      exactFields: ['status', 'severity'],
      arrayFields: ['departmentId', 'auditId', 'responsibleUserId'],
      dateRangeFields: [{ field: 'dueDate', startKey: 'dueDateFrom', endKey: 'dueDateTo' }],
    });

    if (mode === PaginationMode.CURSOR) {
      const qb = this.findingRepository
        .createQueryBuilder('entity')
        .leftJoinAndSelect('entity.audit', 'audit')
        .leftJoinAndSelect('entity.clause', 'clause')
        .leftJoinAndSelect('entity.department', 'department')
        .leftJoinAndSelect('entity.responsibleUser', 'responsibleUser')
        .leftJoinAndSelect('entity.createdBy', 'createdBy')
        .leftJoinAndSelect('entity.ncr', 'ncr')
        .leftJoinAndSelect('entity.document', 'document');

      Object.entries(where).forEach(([key, value]) => {
        qb.andWhere(`entity.${key} = :${key}`, { [key]: value });
      });

      applySearch(qb, search, ['findingNumber', 'description', 'evidence'], 'entity');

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

    const qb = this.findingRepository
      .createQueryBuilder('finding')
      .leftJoinAndSelect('finding.audit', 'audit')
      .leftJoinAndSelect('finding.clause', 'clause')
      .leftJoinAndSelect('finding.department', 'department')
      .leftJoinAndSelect('finding.responsibleUser', 'responsibleUser')
      .leftJoinAndSelect('finding.createdBy', 'createdBy')
      .leftJoinAndSelect('finding.ncr', 'ncr')
      .leftJoinAndSelect('finding.document', 'document');

    Object.entries(where).forEach(([key, value]) => {
      qb.andWhere(`finding.${key} = :${key}`, { [key]: value });
    });

    applySearch(qb, search, ['findingNumber', 'description', 'evidence'], 'finding');

    if (sortBy) {
      qb.orderBy(`finding.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.orderBy('finding.createdAt', 'DESC');
    }
    qb.skip((page - 1) * l).take(l);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, l);
  }

  async findOne(id: string): Promise<Finding> {
    return this.findByParam(id, ['audit', 'clause', 'department', 'responsibleUser', 'createdBy', 'ncr', 'signatures', 'document']);
  }

  private async findByParam(id: string, relations: string[]): Promise<Finding> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const query = this.findingRepository.createQueryBuilder('finding');

    if (uuidRegex.test(id)) {
      query.where('finding.id = :id OR finding.findingNumber = :idText', { id, idText: id });
    } else {
      query.where('finding.findingNumber = :id', { id });
    }

    for (const relation of relations) {
      query.leftJoinAndSelect(`finding.${relation}`, relation);
    }

    const finding = await query.getOne();
    if (!finding) throw new NotFoundException('Finding not found');
    return finding;
  }

  async findByAudit(auditId: string): Promise<Finding[]> {
    return this.findingRepository.find({
      where: { auditId },
      relations: {
    clause: true,
    department: true,
    responsibleUser: true,
    ncr: true,
    document: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findByDepartment(departmentId: string): Promise<Finding[]> {
    return this.findingRepository.find({
      where: { departmentId },
      relations: {
    audit: true,
    clause: true,
    responsibleUser: true,
    ncr: true,
    document: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, dto: UpdateFindingDto, userId: string): Promise<Finding> {
    const finding = await this.findOne(id);

    if (finding.status !== 'open') {
      throw new BadRequestException('Only open findings can be edited');
    }

    if (dto.clauseId) {
      const clause = await this.clauseRepository.findOne({ where: { id: dto.clauseId } });
      if (!clause) throw new NotFoundException('ISO clause not found');
    }

    if (dto.departmentId) {
      const department = await this.departmentRepository.findOne({ where: { id: dto.departmentId } });
      if (!department) throw new NotFoundException('Department not found');
    }

    if (dto.responsibleUserId) {
      const user = await this.userRepository.findOne({ where: { id: dto.responsibleUserId } });
      if (!user) throw new NotFoundException('User not found');
    }

    if (dto.documentId) {
      const document = await this.documentRepository.findOne({ where: { id: dto.documentId } });
      if (!document) throw new NotFoundException('Document not found');
    }

    Object.assign(finding, dto);
    if (dto.dueDate) finding.dueDate = new Date(dto.dueDate);

    const saved = await this.findingRepository.save(finding);

    await this.auditTrailService.log({
      entityType: 'finding',
      entityId: id,
      action: 'finding.updated',
      metadata: { findingNumber: saved.findingNumber },
      userId,
    });

    return saved;
  }

  async close(id: string, userId: string): Promise<Finding> {
    const finding = await this.findOne(id);

    if (finding.status === 'closed') {
      throw new ConflictException('Finding is already closed');
    }

    finding.status = 'closed';
    finding.closedAt = new Date();
    finding.closedById = userId;

    const saved = await this.findingRepository.save(finding);

    await this.auditTrailService.log({
      entityType: 'finding',
      entityId: id,
      action: 'finding.closed',
      metadata: { findingNumber: finding.findingNumber },
      userId,
    });

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const finding = await this.findOne(id);

    await this.findingRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'finding',
      entityId: id,
      action: 'finding.deleted',
      metadata: { findingNumber: finding.findingNumber, auditId: finding.auditId },
      userId,
    });

    this.logger.log(`Finding ${finding.findingNumber} (${id}) soft-deleted by user ${userId}`);
  }

  async duplicate(id: string): Promise<Finding> {
    return duplicateEntity(this.findingRepository, id, (clone) => {
      delete clone.findingNumber;
      delete clone.status;
      delete clone.closedAt;
      delete clone.closedById;
      return clone;
    });
  }

  private async generateFindingNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `FND-${year}-`;

    const lastFinding = await this.findingRepository
      .createQueryBuilder('f')
      .where('f.findingNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('f."findingNumber"', 'DESC')
      .setLock('pessimistic_write')
      .getOne();

    let nextSeq = 1;
    if (lastFinding) {
      const parts = lastFinding.findingNumber.split('-');
      nextSeq = parseInt(parts[2], 10) + 1;
    }

    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
}
