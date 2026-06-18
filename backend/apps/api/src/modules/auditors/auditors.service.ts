import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual, Not, Brackets } from 'typeorm';
import { Auditor } from './entities/auditor.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { AuditorCertification } from './entities/auditor-certification.entity';
import { AuditorTrainingRecord } from './entities/auditor-training.entity';
import { AuditorCompetenceRecord } from './entities/auditor-competence.entity';
import {
  CreateAuditorDto,
  UpdateAuditorDto,
  AddCertificationDto,
  AddTrainingDto,
  AddCompetenceDto,
  AvailableAuditorQueryDto,
} from './dto/create-auditor.dto';

@Injectable()
export class AuditorsService {
  constructor(
    @InjectRepository(Auditor)
    private auditorRepository: Repository<Auditor>,
    @InjectRepository(AuditorCertification)
    private certificationRepository: Repository<AuditorCertification>,
    @InjectRepository(AuditorTrainingRecord)
    private trainingRepository: Repository<AuditorTrainingRecord>,
    @InjectRepository(AuditorCompetenceRecord)
    private competenceRepository: Repository<AuditorCompetenceRecord>,
  ) {}

  async create(dto: CreateAuditorDto): Promise<Auditor> {
    if (dto.userId) {
      const existing = await this.auditorRepository.findOne({
        where: { userId: dto.userId },
      });
      if (existing) throw new ConflictException('User is already registered as an auditor');
    }
    const auditor = this.auditorRepository.create(dto);
    return this.auditorRepository.save(auditor);
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.auditorRepository.findAndCount({
      relations: ['department', 'certifications', 'trainingRecords', 'competenceRecords'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Auditor> {
    const auditor = await this.auditorRepository.findOne({
      where: { id },
      relations: [
        'user',
        'user.department',
        'department',
        'certifications',
        'trainingRecords',
        'competenceRecords',
        'competenceRecords.assessor',
      ],
    });
    if (!auditor) throw new NotFoundException(`Auditor ${id} not found`);
    return auditor;
  }

  async update(id: string, dto: UpdateAuditorDto): Promise<Auditor> {
    const auditor = await this.findOne(id);
    Object.assign(auditor, dto);
    return this.auditorRepository.save(auditor);
  }

  async remove(id: string): Promise<void> {
    const auditor = await this.findOne(id);
    await this.competenceRepository.delete({ auditorId: id });
    await this.trainingRepository.delete({ auditorId: id });
    await this.certificationRepository.delete({ auditorId: id });
    await this.auditorRepository.remove(auditor);
  }

  async findAvailable(dto: AvailableAuditorQueryDto): Promise<Auditor[]> {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    return this.auditorRepository
      .createQueryBuilder('auditor')
      .innerJoinAndSelect('auditor.user', 'user')
      .leftJoin(
        'audit_auditors',
        'aa',
        'aa.userId = user.id',
      )
      .leftJoin(
        'audits',
        'a',
        'a.id = aa.auditId AND a.status NOT IN (:...excludedStatuses) AND ' +
        '((a.startDate BETWEEN :start AND :end) OR (a.endDate BETWEEN :start AND :end) OR ' +
        '(a.startDate <= :start AND a.endDate >= :end))',
        { start, end, excludedStatuses: ['cancelled', 'completed'] },
      )
      .where('auditor.isActive = :active', { active: true })
      .andWhere(
        '(user.departmentId IS NULL OR user.departmentId != :deptId OR :deptId IS NULL)',
        { deptId: dto.departmentId },
      )
      .andWhere('a.id IS NULL')
      .getMany();
  }

  async getCertifications(auditorId: string): Promise<AuditorCertification[]> {
    await this.findOne(auditorId);
    return this.certificationRepository.find({
      where: { auditorId },
    });
  }

  async addCertification(
    auditorId: string,
    dto: AddCertificationDto,
  ): Promise<AuditorCertification> {
    await this.findOne(auditorId);
    const cert = this.certificationRepository.create({
      auditorId,
      certificationName: dto.certificationName,
      issuingBody: dto.issuingBody,
      issueDate: new Date(dto.issueDate),
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
    });
    return this.certificationRepository.save(cert);
  }

  async getTraining(auditorId: string): Promise<AuditorTrainingRecord[]> {
    await this.findOne(auditorId);
    return this.trainingRepository.find({ where: { auditorId } });
  }

  async addTraining(
    auditorId: string,
    dto: AddTrainingDto,
  ): Promise<AuditorTrainingRecord> {
    await this.findOne(auditorId);
    const training = this.trainingRepository.create({
      auditorId,
      trainingName: dto.trainingName,
      provider: dto.provider,
      date: new Date(dto.date),
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
      certificateUrl: dto.certificateUrl,
    });
    return this.trainingRepository.save(training);
  }

  async getCompetence(auditorId: string): Promise<AuditorCompetenceRecord[]> {
    await this.findOne(auditorId);
    return this.competenceRepository.find({
      where: { auditorId },
      relations: ['assessor'],
    });
  }

  async addCompetence(
    auditorId: string,
    dto: AddCompetenceDto,
  ): Promise<AuditorCompetenceRecord> {
    await this.findOne(auditorId);
    const record = this.competenceRepository.create({
      auditorId,
      competenceArea: dto.competenceArea,
      proficiencyLevel: dto.proficiencyLevel,
      lastAssessedDate: new Date(dto.lastAssessedDate),
      assessorId: dto.assessorId,
    });
    return this.competenceRepository.save(record);
  }
}
