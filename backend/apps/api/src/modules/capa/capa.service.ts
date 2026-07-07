import { Injectable, NotFoundException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CapaRecord } from './entities/capa-record.entity';
import { CapaAction } from './entities/capa-action.entity';
import { CapaEffectivenessEvaluation } from './entities/capa-effectiveness.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { User } from '../users/entities/user.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { CreateCapaDto } from './dto/create-capa.dto';
import { UpdateCapaDto } from './dto/update-capa.dto';
import { CreateActionDto } from './dto/create-action.dto';
import { CreateEffectivenessDto } from './dto/create-effectiveness.dto';
import { CapaFilterDto } from './dto/capa-filter.dto';
import { buildWhere, applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

const VALID_TRANSITIONS: Record<string, string[]> = {
  identified: ['investigation'],
  investigation: ['action_planned', 'identified'],
  action_planned: ['in_progress'],
  in_progress: ['verification'],
  verification: ['closed'],
  closed: [],
};

@Injectable()
export class CapaService {
  private readonly logger = new Logger(CapaService.name);

  constructor(
    @InjectRepository(CapaRecord)
    private capaRepository: Repository<CapaRecord>,
    @InjectRepository(CapaAction)
    private actionRepository: Repository<CapaAction>,
    @InjectRepository(CapaEffectivenessEvaluation)
    private evaluationRepository: Repository<CapaEffectivenessEvaluation>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateCapaDto, userId: string): Promise<CapaRecord> {
    const ncr = await this.ncrRepository.findOne({ where: { id: dto.ncrId } });
    if (!ncr) throw new NotFoundException('NCR not found');

    if (!['open', 'investigation', 'corrective_action'].includes(ncr.status)) {
      throw new BadRequestException('Cannot create CAPA for an NCR that is in verification or closure status');
    }

    const existingCapa = await this.capaRepository.findOne({ where: { ncrId: dto.ncrId } });
    if (existingCapa) throw new ConflictException('A CAPA record already exists for this NCR');

    const responsiblePerson = await this.userRepository.findOne({ where: { id: dto.responsiblePersonId } });
    if (!responsiblePerson) throw new NotFoundException('Responsible person not found');

    const capaNumber = await this.generateCapaNumber();

    const capa = this.capaRepository.create({
      ...dto,
      capaNumber,
      status: 'identified',
      createdById: userId,
      dueDate: new Date(dto.dueDate),
    });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const saved = await queryRunner.manager.save(capa);
      ncr.status = 'corrective_action';
      await queryRunner.manager.save(ncr);
      await queryRunner.commitTransaction();

      await this.auditTrailService.log({
        entityType: 'capa',
        entityId: saved.id,
        action: 'capa.created',
        metadata: { capaNumber: saved.capaNumber, ncrId: dto.ncrId, type: dto.type },
        userId,
      });

      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(filterDto?: CapaFilterDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search, ...filters } = filterDto || {};
    const where = buildWhere<CapaRecord>(filters, {
      exactFields: ['status', 'type'],
      arrayFields: ['responsiblePersonId', 'ncrId'],
      dateRangeFields: [{ field: 'dueDate', startKey: 'dueDateFrom', endKey: 'dueDateTo' }],
    });

    const qb = this.capaRepository
      .createQueryBuilder('capa')
      .leftJoinAndSelect('capa.ncr', 'ncr')
      .leftJoinAndSelect('capa.responsiblePerson', 'responsiblePerson')
      .leftJoinAndSelect('capa.createdBy', 'createdBy');

    Object.entries(where).forEach(([key, value]) => {
      qb.andWhere(`capa.${key} = :${key}`, { [key]: value });
    });

    applySearch(qb, search, ['capaNumber', 'title', 'description', 'actionPlan', 'rootCauseDescription'], 'capa');

    if (sortBy) {
      qb.orderBy(`capa.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.orderBy('capa.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<CapaRecord> {
    return this.findByParam(id, ['ncr', 'ncr.finding', 'responsiblePerson', 'createdBy', 'actions', 'actions.responsibleUser', 'evaluations', 'evaluations.evaluator', 'signatures']);
  }

  private async findByParam(id: string, relations: string[]): Promise<CapaRecord> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const query = this.capaRepository.createQueryBuilder('capa');

    if (uuidRegex.test(id)) {
      query.where('capa.id = :id OR capa.capaNumber = :idText', { id, idText: id });
    } else {
      query.where('capa.capaNumber = :id', { id });
    }

    const joined = new Set<string>();

    for (const relation of relations) {
      if (relation.includes('.')) {
        const parts = relation.split('.');
        const parent = parts[0];
        const nested = parts[1];
        const alias = `${parent}_${nested}`;
        if (!joined.has(parent)) {
          query.leftJoinAndSelect(`capa.${parent}`, parent);
          joined.add(parent);
        }
        if (!joined.has(alias)) {
          query.leftJoinAndSelect(`${parent}.${nested}`, alias);
          joined.add(alias);
        }
      } else {
        if (!joined.has(relation)) {
          query.leftJoinAndSelect(`capa.${relation}`, relation);
          joined.add(relation);
        }
      }
    }

    const capa = await query.getOne();
    if (!capa) throw new NotFoundException('CAPA record not found');
    return capa;
  }

  async update(id: string, dto: UpdateCapaDto, userId: string): Promise<CapaRecord> {
    const capa = await this.findOne(id);

    if (capa.status === 'closed') {
      throw new BadRequestException('Cannot update a closed CAPA record');
    }

    if (dto.responsiblePersonId) {
      const user = await this.userRepository.findOne({ where: { id: dto.responsiblePersonId } });
      if (!user) throw new NotFoundException('User not found');
    }

    Object.assign(capa, dto);
    if (dto.dueDate) capa.dueDate = new Date(dto.dueDate);

    const saved = await this.capaRepository.save(capa);

    await this.auditTrailService.log({
      entityType: 'capa',
      entityId: id,
      action: 'capa.updated',
      metadata: { capaNumber: saved.capaNumber },
      userId,
    });

    return saved;
  }

  async updateStatus(id: string, status: string, userId: string): Promise<CapaRecord> {
    const capa = await this.findOne(id);

    if (!VALID_TRANSITIONS[capa.status]?.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from '${capa.status}' to '${status}'. Allowed: ${VALID_TRANSITIONS[capa.status]?.join(', ') || 'none'}`,
      );
    }

    if (status === 'action_planned' || status === 'in_progress') {
      const investigation = capa.rootCauseDescription || capa.description;
      if (!investigation) {
        throw new BadRequestException('Cannot advance CAPA without root cause documentation');
      }
    }

    if (status === 'verification') {
      const actions = await this.actionRepository.count({ where: { capaId: id } });
      if (actions === 0) {
        throw new BadRequestException('Cannot move to verification without at least one corrective action');
      }
    }

    if (status === 'closed') {
      const evaluations = await this.evaluationRepository.count({ where: { capaId: id } });
      if (evaluations === 0) {
        throw new BadRequestException('Cannot close CAPA without at least one effectiveness evaluation');
      }
    }

    const previousStatus = capa.status;
    capa.status = status;

    if (status === 'closed') {
      capa.closedAt = new Date();
    }

    const saved = await this.capaRepository.save(capa);

    await this.auditTrailService.log({
      entityType: 'capa',
      entityId: id,
      action: 'capa.status.updated',
      changes: { previousStatus, newStatus: status },
      userId,
    });

    return saved;
  }

  async addAction(id: string, dto: CreateActionDto, userId: string): Promise<CapaAction> {
    const capa = await this.findOne(id);

    if (capa.status === 'closed') {
      throw new BadRequestException('Cannot add actions to a closed CAPA record');
    }

    const responsibleUser = await this.userRepository.findOne({ where: { id: dto.responsibleUserId } });
    if (!responsibleUser) throw new NotFoundException('User not found');

    const action = this.actionRepository.create({
      capaId: id,
      description: dto.description,
      responsibleUserId: dto.responsibleUserId,
      dueDate: new Date(dto.dueDate),
      notes: dto.notes,
    });

    const savedAction = await this.actionRepository.save(action);

    await this.auditTrailService.log({
      entityType: 'capa',
      entityId: id,
      action: 'capa.action.added',
      metadata: { actionId: savedAction.id, description: dto.description },
      userId,
    });

    return savedAction;
  }

  async addEffectivenessEvaluation(id: string, dto: CreateEffectivenessDto, userId: string): Promise<CapaEffectivenessEvaluation> {
    const capa = await this.findOne(id);

    if (capa.status !== 'verification') {
      throw new BadRequestException('CAPA must be in verification status for effectiveness evaluation');
    }

    const evaluator = await this.userRepository.findOne({ where: { id: dto.evaluatorId } });
    if (!evaluator) throw new NotFoundException('Evaluator not found');

    const evaluation = this.evaluationRepository.create({
      capaId: id,
      evaluatorId: dto.evaluatorId,
      evaluationDate: new Date(dto.evaluationDate),
      rating: dto.rating,
      comments: dto.comments,
      followUpRequired: dto.followUpRequired ?? false,
    });

    const saved = await this.evaluationRepository.save(evaluation);

    capa.effectivenessRating = dto.rating;
    await this.capaRepository.save(capa);

    await this.auditTrailService.log({
      entityType: 'capa',
      entityId: id,
      action: 'capa.evaluation.added',
      metadata: { evaluationId: saved.id, rating: dto.rating },
      userId,
    });

    return saved;
  }

  async getActions(id: string): Promise<CapaAction[]> {
    const capa = await this.findOne(id);
    return this.actionRepository.find({
      where: { capaId: id },
      relations: {
    responsibleUser: true
},
      order: { createdAt: 'ASC' },
    });
  }

  async remove(id: string, userId?: string): Promise<void> {
    const capa = await this.findOne(id);

    await this.capaRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'capa',
      entityId: id,
      action: 'capa.deleted',
      metadata: { capaNumber: capa.capaNumber, ncrId: capa.ncrId },
      userId,
    });

    this.logger.log(`CAPA ${capa.capaNumber} (${id}) soft-deleted by user ${userId}`);
  }

  async duplicate(id: string, name?: string): Promise<CapaRecord> {
    return duplicateEntity(this.capaRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.capaNumber;
      delete clone.status;
      delete clone.closedAt;
      return clone;
    });
  }

  private async generateCapaNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `CAPA-${year}-`;

    const lastCapa = await this.capaRepository
      .createQueryBuilder('c')
      .where('c.capaNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('c."capaNumber"', 'DESC')
      .setLock('pessimistic_write')
      .getOne();

    let nextSeq = 1;
    if (lastCapa) {
      const parts = lastCapa.capaNumber.split('-');
      nextSeq = parseInt(parts[2], 10) + 1;
    }

    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
}
