import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Ncr } from './entities/ncr.entity';
import { NcrInvestigation } from './entities/ncr-investigation.entity';
import { NcrVerification } from './entities/ncr-verification.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { User } from '../users/entities/user.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { CreateNcrDto } from './dto/create-ncr.dto';
import { UpdateNcrDto } from './dto/update-ncr.dto';
import { CreateInvestigationDto } from './dto/create-investigation.dto';
import { CreateVerificationDto } from './dto/create-verification.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

const VALID_TRANSITIONS: Record<string, string[]> = {
  open: ['investigation'],
  investigation: ['corrective_action', 'open'],
  corrective_action: ['verification'],
  verification: ['closure'],
  closure: [],
};

@Injectable()
export class NcrsService {
  constructor(
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    @InjectRepository(NcrInvestigation)
    private investigationRepository: Repository<NcrInvestigation>,
    @InjectRepository(NcrVerification)
    private verificationRepository: Repository<NcrVerification>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(IsoClause)
    private clauseRepository: Repository<IsoClause>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateNcrDto): Promise<Ncr> {
    const finding = await this.findingRepository.findOne({ where: { id: dto.findingId } });
    if (!finding) throw new NotFoundException('Finding not found');

    const existingNcr = await this.ncrRepository.findOne({ where: { findingId: dto.findingId } });
    if (existingNcr) throw new ConflictException('An NCR already exists for this finding');

    const audit = await this.auditRepository.findOne({ where: { id: dto.auditId } });
    if (!audit) throw new NotFoundException('Audit not found');

    const clause = await this.clauseRepository.findOne({ where: { id: dto.clauseId } });
    if (!clause) throw new NotFoundException('ISO clause not found');

    const owner = await this.userRepository.findOne({ where: { id: dto.responsibleOwnerId } });
    if (!owner) throw new NotFoundException('Responsible owner not found');

    const ncrNumber = await this.generateNcrNumber();

    const ncr = this.ncrRepository.create({
      ...dto,
      ncrNumber,
      status: 'open',
      openedDate: new Date(),
      dueDate: new Date(dto.dueDate),
    });

    const saved = await this.ncrRepository.save(ncr);

    finding.status = 'corrective_action';
    await this.findingRepository.save(finding);

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.ncrRepository.findAndCount({
      relations: ['finding', 'audit', 'clause', 'responsibleOwner', 'investigations', 'verifications', 'capa'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Ncr> {
    return this.findByParam(id, ['finding', 'audit', 'clause', 'responsibleOwner', 'investigations', 'investigations.investigator', 'verifications', 'verifications.verifiedBy', 'capa', 'signatures']);
  }

  private async findByParam(id: string, relations: string[]): Promise<Ncr> {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const query = this.ncrRepository.createQueryBuilder('ncr');

    if (uuidRegex.test(id)) {
      query.where('ncr.id = :id OR ncr.ncrNumber = :idText', { id, idText: id });
    } else {
      query.where('ncr.ncrNumber = :id', { id });
    }

    const joined = new Set<string>();

    for (const relation of relations) {
      if (relation.includes('.')) {
        const parts = relation.split('.');
        const parent = parts[0];
        const nested = parts[1];
        const alias = `${parent}_${nested}`;
        if (!joined.has(parent)) {
          query.leftJoinAndSelect(`ncr.${parent}`, parent);
          joined.add(parent);
        }
        if (!joined.has(alias)) {
          query.leftJoinAndSelect(`${parent}.${nested}`, alias);
          joined.add(alias);
        }
      } else {
        if (!joined.has(relation)) {
          query.leftJoinAndSelect(`ncr.${relation}`, relation);
          joined.add(relation);
        }
      }
    }

    const ncr = await query.getOne();
    if (!ncr) throw new NotFoundException('NCR not found');
    return ncr;
  }

  async update(id: string, dto: UpdateNcrDto): Promise<Ncr> {
    const ncr = await this.findOne(id);

    if (ncr.status !== 'open') {
      throw new BadRequestException('Only open NCRs can be edited');
    }

    if (dto.clauseId) {
      const clause = await this.clauseRepository.findOne({ where: { id: dto.clauseId } });
      if (!clause) throw new NotFoundException('ISO clause not found');
    }

    if (dto.responsibleOwnerId) {
      const user = await this.userRepository.findOne({ where: { id: dto.responsibleOwnerId } });
      if (!user) throw new NotFoundException('User not found');
    }

    Object.assign(ncr, dto);
    if (dto.dueDate) ncr.dueDate = new Date(dto.dueDate);

    return this.ncrRepository.save(ncr);
  }

  async updateStatus(id: string, status: string, userId: string): Promise<Ncr> {
    const ncr = await this.findOne(id);

    if (!VALID_TRANSITIONS[ncr.status]?.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from '${ncr.status}' to '${status}'. Allowed: ${VALID_TRANSITIONS[ncr.status]?.join(', ') || 'none'}`,
      );
    }

    if (status === 'investigation') {
      if (!ncr.responsibleOwnerId) {
        throw new BadRequestException('Cannot start investigation without a responsible owner');
      }
    }

    if (status === 'corrective_action') {
      const investigations = await this.investigationRepository.count({
        where: { ncrId: ncr.id },
      });
      if (investigations === 0) {
        throw new BadRequestException('Cannot move to corrective action without at least one investigation');
      }
    }

    if (status === 'verification') {
      if (!ncr.rootCause && !ncr.description) {
        throw new BadRequestException('Cannot move to verification without root cause documentation');
      }
    }

    if (status === 'closure') {
      const verifications = await this.verificationRepository.count({
        where: { ncrId: ncr.id },
      });
      if (verifications === 0) {
        throw new BadRequestException('Cannot close NCR without at least one verification');
      }
    }

    ncr.status = status;

    if (status === 'closure') {
      ncr.closedDate = new Date();
    }

    return this.ncrRepository.save(ncr);
  }

  async addInvestigation(id: string, dto: CreateInvestigationDto, userId: string): Promise<NcrInvestigation> {
    const ncr = await this.findOne(id);

    if (ncr.status !== 'investigation') {
      throw new BadRequestException('NCR must be in investigation status');
    }

    const investigator = await this.userRepository.findOne({ where: { id: dto.investigatorId } });
    if (!investigator) throw new NotFoundException('Investigator not found');

    const investigation = this.investigationRepository.create({
      ncrId: id,
      investigatorId: dto.investigatorId,
      investigationDetails: dto.investigationDetails,
      findings: dto.findings,
      submittedDate: new Date(dto.submittedDate),
      approvedById: dto.approvedById,
    });

    return this.investigationRepository.save(investigation);
  }

  async addVerification(id: string, dto: CreateVerificationDto, userId: string): Promise<NcrVerification> {
    const ncr = await this.findOne(id);

    if (ncr.status !== 'verification') {
      throw new BadRequestException('NCR must be in verification status');
    }

    const verifier = await this.userRepository.findOne({ where: { id: dto.verifiedById } });
    if (!verifier) throw new NotFoundException('Verifier not found');

    const verification = this.verificationRepository.create({
      ncrId: id,
      verifiedById: dto.verifiedById,
      verificationDate: new Date(dto.verificationDate),
      result: dto.result,
      comments: dto.comments,
    });

    return this.verificationRepository.save(verification);
  }

  async remove(id: string): Promise<void> {
    const ncr = await this.findOne(id);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await queryRunner.manager.delete(NcrVerification, { ncrId: id });
      await queryRunner.manager.delete(NcrInvestigation, { ncrId: id });
      await queryRunner.manager.delete(DigitalSignature, { ncrId: id });
      await queryRunner.manager.delete(CapaRecord, { ncrId: id });
      await queryRunner.manager.remove(ncr);
      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async generateNcrNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `NCR-${year}-`;

    const lastNcr = await this.ncrRepository
      .createQueryBuilder('n')
      .where('n.ncrNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('n.ncrNumber', 'DESC')
      .setLock('pessimistic_write')
      .getOne();

    let nextSeq = 1;
    if (lastNcr) {
      const parts = lastNcr.ncrNumber.split('-');
      nextSeq = parseInt(parts[2], 10) + 1;
    }

    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
}
