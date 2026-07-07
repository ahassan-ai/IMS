import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier } from './entities/supplier.entity';
import { SupplierEvaluation } from './entities/supplier-evaluation.entity';
import { CreateSupplierDto, UpdateSupplierDto, CreateSupplierEvaluationDto } from './dto/supplier.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
    @InjectRepository(SupplierEvaluation)
    private evaluationRepository: Repository<SupplierEvaluation>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateSupplierNumber(): Promise<string> {
    const last = await this.supplierRepository
      .createQueryBuilder('s').select('s.supplierNumber')
      .orderBy('s.supplierNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.supplierNumber.split('-')[1], 10) + 1 : 1;
    return `SUP-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateSupplierDto, userId?: string): Promise<Supplier> {
    const supplier = this.supplierRepository.create({ ...dto, supplierNumber: await this.generateSupplierNumber() });
    const saved = await this.supplierRepository.save(supplier);

    await this.auditTrailService.log({
      entityType: 'supplier',
      entityId: saved.id,
      action: 'supplier.created',
      metadata: { name: saved.name, supplierNumber: saved.supplierNumber },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.supplierRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findOne({ where: { id }, relations: {
    evaluations: {
                                            evaluator: true
    }
} });
    if (!supplier) throw new NotFoundException(`Supplier ${id} not found`);
    return supplier;
  }

  async update(id: string, dto: UpdateSupplierDto, userId?: string): Promise<Supplier> {
    const supplier = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (supplier as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(supplier, dto);
    const saved = await this.supplierRepository.save(supplier);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'supplier',
        entityId: id,
        action: 'supplier.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }

    return saved;
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<Supplier> {
    const duplicated = await duplicateEntity(this.supplierRepository, id, (clone) => {
      if (name) clone.name = name;
      delete clone.supplierNumber;
      clone.status = 'pending';
      clone.isActive = true;
      clone.lastScore = null;
      clone.lastEvaluationDate = null;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'supplier',
      entityId: duplicated.id,
      action: 'supplier.duplicated',
      metadata: { name: duplicated.name, sourceSupplierId: id },
      userId,
    });

    return duplicated;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const supplier = await this.supplierRepository.findOne({ where: { id } });
    if (!supplier) throw new NotFoundException(`Supplier ${id} not found`);
    await this.supplierRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'supplier',
      entityId: id,
      action: 'supplier.deleted',
      metadata: { name: supplier.name },
      userId,
    });
  }

  async addEvaluation(dto: CreateSupplierEvaluationDto, userId?: string): Promise<SupplierEvaluation> {
    const evaluation = this.evaluationRepository.create(dto);
    const saved = await this.evaluationRepository.save(evaluation);
    await this.supplierRepository.update(dto.supplierId, { lastScore: dto.totalScore, lastEvaluationDate: new Date(dto.evaluationDate) });

    await this.auditTrailService.log({
      entityType: 'supplier_evaluation',
      entityId: saved.id,
      action: 'supplier_evaluation.created',
      metadata: { supplierId: dto.supplierId, totalScore: dto.totalScore },
      userId,
    });

    return saved;
  }

  async findEvaluations(supplierId: string): Promise<SupplierEvaluation[]> {
    return this.evaluationRepository.find({ where: { supplierId }, order: { createdAt: 'DESC' }, relations: {
    evaluator: true
} });
  }
}
