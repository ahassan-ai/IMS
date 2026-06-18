import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CapaRecord } from './entities/capa-record.entity';
import { CapaAction } from './entities/capa-action.entity';
import { CapaEffectivenessEvaluation } from './entities/capa-effectiveness.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { User } from '../users/entities/user.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { CreateCapaDto } from './dto/create-capa.dto';
import { UpdateCapaDto } from './dto/update-capa.dto';
import { CreateActionDto } from './dto/create-action.dto';
import { CreateEffectivenessDto } from './dto/create-effectiveness.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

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
      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.capaRepository.findAndCount({
      relations: ['ncr', 'responsiblePerson', 'createdBy', 'actions', 'evaluations'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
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

    return this.capaRepository.save(capa);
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

    capa.status = status;

    if (status === 'closed') {
      capa.closedAt = new Date();
    }

    return this.capaRepository.save(capa);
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

    return this.actionRepository.save(action);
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

    return saved;
  }

  async getActions(id: string): Promise<CapaAction[]> {
    const capa = await this.findOne(id);
    return this.actionRepository.find({
      where: { capaId: id },
      relations: ['responsibleUser'],
      order: { createdAt: 'ASC' },
    });
  }

  async remove(id: string): Promise<void> {
    const capa = await this.findOne(id);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(CapaAction, { capaId: id });
      await queryRunner.manager.delete(CapaEffectivenessEvaluation, { capaId: id });
      await queryRunner.manager.delete(DigitalSignature, { capaId: id });
      await queryRunner.manager.remove(capa);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async generateCapaNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `CAPA-${year}-`;

    const lastCapa = await this.capaRepository
      .createQueryBuilder('c')
      .where('c.capaNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('c.capaNumber', 'DESC')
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
