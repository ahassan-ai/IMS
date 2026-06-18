import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { Finding } from './entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { Document } from '../documents/entities/document.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { CreateFindingDto } from './dto/create-finding.dto';
import { UpdateFindingDto } from './dto/update-finding.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class FindingsService {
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

    return this.findingRepository.save(finding);
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.findingRepository.findAndCount({
      relations: ['audit', 'clause', 'department', 'responsibleUser', 'createdBy', 'ncr', 'document'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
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
      relations: ['clause', 'department', 'responsibleUser', 'ncr', 'document'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByDepartment(departmentId: string): Promise<Finding[]> {
    return this.findingRepository.find({
      where: { departmentId },
      relations: ['audit', 'clause', 'responsibleUser', 'ncr', 'document'],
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

    return this.findingRepository.save(finding);
  }

  async close(id: string, userId: string): Promise<Finding> {
    const finding = await this.findOne(id);

    if (finding.status === 'closed') {
      throw new ConflictException('Finding is already closed');
    }

    finding.status = 'closed';
    finding.closedAt = new Date();
    finding.closedById = userId;

    return this.findingRepository.save(finding);
  }

  async remove(id: string): Promise<void> {
    const finding = await this.findOne(id);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(DigitalSignature, { findingId: id });
      await queryRunner.manager.delete(Ncr, { findingId: id });
      await queryRunner.manager.remove(finding);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async generateFindingNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `FND-${year}-`;

    const lastFinding = await this.findingRepository
      .createQueryBuilder('f')
      .where('f.findingNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('f.findingNumber', 'DESC')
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
