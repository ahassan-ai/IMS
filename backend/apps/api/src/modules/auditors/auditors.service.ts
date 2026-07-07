import { Injectable, NotFoundException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Auditor } from './entities/auditor.entity';
import { User } from '../users/entities/user.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { AuditorCertification } from './entities/auditor-certification.entity';
import { AuditorTrainingRecord } from './entities/auditor-training.entity';
import { AuditorCompetenceRecord } from './entities/auditor-competence.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  CreateAuditorDto,
  UpdateAuditorDto,
  AddCertificationDto,
  UpdateCertificationDto,
  AddTrainingDto,
  UpdateTrainingDto,
  AddCompetenceDto,
  UpdateCompetenceDto,
  AvailableAuditorQueryDto,
} from './dto/create-auditor.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';

@Injectable()
export class AuditorsService {
  private readonly logger = new Logger(AuditorsService.name);

  constructor(
    @InjectRepository(Auditor)
    private auditorRepository: Repository<Auditor>,
    @InjectRepository(AuditorCertification)
    private certificationRepository: Repository<AuditorCertification>,
    @InjectRepository(AuditorTrainingRecord)
    private trainingRepository: Repository<AuditorTrainingRecord>,
    @InjectRepository(AuditorCompetenceRecord)
    private competenceRepository: Repository<AuditorCompetenceRecord>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private auditTrailService: AuditTrailService,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateAuditorDto, userId?: string): Promise<Auditor> {
    if (dto.userId) {
      const existing = await this.auditorRepository.findOne({
        where: { userId: dto.userId },
      });
      if (existing) throw new ConflictException('User is already registered as an auditor');

      const userExists = await this.userRepository.findOne({ where: { id: dto.userId } });
      if (!userExists) throw new BadRequestException(`User ${dto.userId} not found`);
    }
    const auditor = this.auditorRepository.create(dto);
    const saved = await this.auditorRepository.save(auditor);

    await this.auditTrailService.log({
      entityType: 'auditor',
      entityId: saved.id,
      action: 'auditor.created',
      metadata: { fullName: saved.fullName, employeeId: saved.employeeId },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search } = paginationDto || {};
    const qb: SelectQueryBuilder<Auditor> = this.auditorRepository.createQueryBuilder('auditor')
      .leftJoinAndSelect('auditor.department', 'department');

    applySearch(qb, search, ['auditor.fullName', 'auditor.email', 'auditor.employeeId']);
    if (sortBy) {
      qb.orderBy(`auditor.${sortBy}`, sortOrder);
    } else {
      qb.orderBy('auditor.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(Math.min(limit, 100));

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Auditor> {
    const auditor = await this.auditorRepository.findOne({
      where: { id },
      relations: {
    user: {
                                            department: true
    },
    department: true,
    certifications: true,
    trainingRecords: true,
    competenceRecords: {
                                            assessor: true
    }
},
    });
    if (!auditor) throw new NotFoundException(`Auditor ${id} not found`);
    return auditor;
  }

  async duplicate(id: string, name?: string): Promise<Auditor> {
    return duplicateEntity(this.auditorRepository, id, (clone) => {
      if (name) clone.fullName = name;
      delete clone.userId;
      return clone;
    });
  }

  async update(id: string, dto: UpdateAuditorDto, userId?: string): Promise<Auditor> {
    const auditor = await this.findOne(id);
    Object.assign(auditor, dto);
    const saved = await this.auditorRepository.save(auditor);

    await this.auditTrailService.log({
      entityType: 'auditor',
      entityId: id,
      action: 'auditor.updated',
      metadata: { fullName: saved.fullName },
      userId,
    });

    return saved;
  }

  async updateStatus(id: string, status: string, userId?: string): Promise<Auditor> {
    const auditor = await this.findOne(id);
    const validTransitions: Record<string, string[]> = {
      active: ['inactive', 'on_leave'],
      inactive: ['active'],
      on_leave: ['active', 'inactive'],
    };
    const allowed = validTransitions[auditor.status];
    if (!allowed || !allowed.includes(status)) {
      throw new BadRequestException(`Cannot transition from ${auditor.status} to ${status}`);
    }
    const previousStatus = auditor.status;
    auditor.status = status;
    auditor.isActive = status === 'active';
    const saved = await this.auditorRepository.save(auditor);

    await this.auditTrailService.log({
      entityType: 'auditor',
      entityId: id,
      action: 'auditor.status.updated',
      changes: { previousStatus, newStatus: status },
      userId,
    });

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const auditor = await this.findOne(id);
    await this.auditorRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'auditor',
      entityId: id,
      action: 'auditor.deleted',
      metadata: { fullName: auditor.fullName, employeeId: auditor.employeeId },
      userId,
    });

    this.logger.log(`Auditor ${auditor.fullName} (${id}) soft-deleted by user ${userId}`);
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
        'aa."usersId" = user.id',
      )
      .leftJoin(
        'audits',
        'a',
        'a.id = aa."auditsId" AND a.status NOT IN (:...excludedStatuses) AND ' +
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
      relations: {
    assessor: true
},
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

  async updateCertification(
    auditorId: string,
    certId: string,
    dto: UpdateCertificationDto,
  ): Promise<AuditorCertification> {
    await this.findOne(auditorId);
    const cert = await this.certificationRepository.findOne({
      where: { id: certId, auditorId },
    });
    if (!cert) throw new NotFoundException(`Certification ${certId} not found`);
    if (dto.certificationName !== undefined) cert.certificationName = dto.certificationName;
    if (dto.issuingBody !== undefined) cert.issuingBody = dto.issuingBody;
    if (dto.issueDate !== undefined) cert.issueDate = new Date(dto.issueDate);
    if (dto.expiryDate !== undefined) cert.expiryDate = dto.expiryDate ? new Date(dto.expiryDate) : null;
    return this.certificationRepository.save(cert);
  }

  async removeCertification(auditorId: string, certId: string): Promise<void> {
    await this.findOne(auditorId);
    const cert = await this.certificationRepository.findOne({
      where: { id: certId, auditorId },
    });
    if (!cert) throw new NotFoundException(`Certification ${certId} not found`);
    await this.certificationRepository.remove(cert);
  }

  async updateTraining(
    auditorId: string,
    trainingId: string,
    dto: UpdateTrainingDto,
  ): Promise<AuditorTrainingRecord> {
    await this.findOne(auditorId);
    const training = await this.trainingRepository.findOne({
      where: { id: trainingId, auditorId },
    });
    if (!training) throw new NotFoundException(`Training record ${trainingId} not found`);
    if (dto.trainingName !== undefined) training.trainingName = dto.trainingName;
    if (dto.provider !== undefined) training.provider = dto.provider;
    if (dto.date !== undefined) training.date = new Date(dto.date);
    if (dto.expiryDate !== undefined) training.expiryDate = dto.expiryDate ? new Date(dto.expiryDate) : null;
    if (dto.certificateUrl !== undefined) training.certificateUrl = dto.certificateUrl;
    return this.trainingRepository.save(training);
  }

  async removeTraining(auditorId: string, trainingId: string): Promise<void> {
    await this.findOne(auditorId);
    const training = await this.trainingRepository.findOne({
      where: { id: trainingId, auditorId },
    });
    if (!training) throw new NotFoundException(`Training record ${trainingId} not found`);
    await this.trainingRepository.remove(training);
  }

  async updateCompetence(
    auditorId: string,
    compId: string,
    dto: UpdateCompetenceDto,
  ): Promise<AuditorCompetenceRecord> {
    await this.findOne(auditorId);
    const comp = await this.competenceRepository.findOne({
      where: { id: compId, auditorId },
    });
    if (!comp) throw new NotFoundException(`Competence record ${compId} not found`);
    if (dto.competenceArea !== undefined) comp.competenceArea = dto.competenceArea;
    if (dto.proficiencyLevel !== undefined) comp.proficiencyLevel = dto.proficiencyLevel;
    if (dto.lastAssessedDate !== undefined) comp.lastAssessedDate = new Date(dto.lastAssessedDate);
    if (dto.assessorId !== undefined) comp.assessorId = dto.assessorId;
    return this.competenceRepository.save(comp);
  }

  async removeCompetence(auditorId: string, compId: string): Promise<void> {
    await this.findOne(auditorId);
    const comp = await this.competenceRepository.findOne({
      where: { id: compId, auditorId },
    });
    if (!comp) throw new NotFoundException(`Competence record ${compId} not found`);
    await this.competenceRepository.remove(comp);
  }
}
