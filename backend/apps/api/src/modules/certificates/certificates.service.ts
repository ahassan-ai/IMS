import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, IsNull } from 'typeorm';
import { OrganizationCertificate, CertificateStatus } from './entities/organization-certificate.entity';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { CertificateFilterDto } from './dto/certificate-filter.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const MS_PER_DAY = 86400000;

const SORTABLE_FIELDS = ['issueDate', 'expiryDate', 'certificateNumber', 'issuingBody', 'status', 'createdAt', 'updatedAt'];

function computeDays(cert: OrganizationCertificate) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const issue = new Date(cert.issueDate);
  const remainingDays = cert.expiryDate
    ? Math.round((new Date(cert.expiryDate).getTime() - today.getTime()) / MS_PER_DAY)
    : null;
  const validityDays = cert.expiryDate
    ? Math.round((new Date(cert.expiryDate).getTime() - issue.getTime()) / MS_PER_DAY)
    : null;
  return { remainingDays, validityDays };
}

@Injectable()
export class CertificatesService {
  constructor(
    @InjectRepository(OrganizationCertificate)
    private certificateRepository: Repository<OrganizationCertificate>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateCertificateDto, userId?: string): Promise<OrganizationCertificate> {
    if (dto.expiryDate && new Date(dto.expiryDate) <= new Date(dto.issueDate)) {
      throw new BadRequestException('expiryDate must be after issueDate');
    }
    const certificate = new OrganizationCertificate();
    Object.assign(certificate, dto);
    const saved = await this.certificateRepository.save(certificate);
    await this.auditTrailService.log({
      entityType: 'certificate',
      entityId: saved.id,
      action: 'certificate.created',
      metadata: { certificateNumber: saved.certificateNumber, issuingBody: saved.issuingBody },
      userId,
    });
    return saved;
  }

  async findAll(dto?: CertificateFilterDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, status, standardId, issuingBody, expiringWithinDays } = dto || {};

    const qb = this.certificateRepository.createQueryBuilder('cert')
      .leftJoinAndSelect('cert.standard', 'standard');

    applySearch(qb, search, ['cert.certificateNumber', 'cert.issuingBody', 'cert.scope'], 'cert');

    if (status) {
      qb.andWhere('cert.status = :status', { status });
    }

    if (standardId) {
      qb.andWhere('cert.standardId = :standardId', { standardId });
    }

    if (issuingBody) {
      qb.andWhere('cert.issuingBody ILIKE :issuingBody', { issuingBody: `%${issuingBody}%` });
    }

    if (expiringWithinDays != null) {
      const now = new Date();
      const future = new Date(now.getTime() + expiringWithinDays * MS_PER_DAY);
      qb.andWhere('cert.expiryDate IS NOT NULL AND cert.expiryDate >= :now AND cert.expiryDate <= :future', { now: now.toISOString().split('T')[0], future: future.toISOString().split('T')[0] });
    }

    if (sortBy) {
      if (!SORTABLE_FIELDS.includes(sortBy)) {
        throw new BadRequestException(`Invalid sort field: ${sortBy}`);
      }
      qb.orderBy(`cert.${sortBy}`, sortOrder || 'DESC');
    } else {
      qb.orderBy('cert.createdAt', 'DESC');
    }

    qb.skip((page - 1) * limit).take(limit);

    const [raw, total] = await qb.getManyAndCount();
    const data = raw.map((cert) => ({ ...cert, ...computeDays(cert) }));
    return PaginatedResult.from(data, total, page, limit);
  }

  async findRaw(id: string): Promise<OrganizationCertificate> {
    const cert = await this.certificateRepository.findOne({
      where: { id },
      relations: {
    standard: true
},
    });
    if (!cert) throw new NotFoundException('Certificate not found');
    return cert;
  }

  async findOne(id: string) {
    const cert = await this.findRaw(id);
    return { ...cert, ...computeDays(cert) };
  }

  async update(id: string, dto: UpdateCertificateDto, userId?: string): Promise<OrganizationCertificate> {
    const certificate = await this.findRaw(id);
    const effectiveIssueDate = dto.issueDate ?? certificate.issueDate;
    const effectiveExpiryDate = dto.expiryDate ?? certificate.expiryDate;
    if (effectiveExpiryDate && new Date(effectiveExpiryDate) <= new Date(effectiveIssueDate)) {
      throw new BadRequestException('expiryDate must be after issueDate');
    }
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (certificate as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(certificate, dto);
    const saved = await this.certificateRepository.save(certificate);
    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'certificate',
        entityId: id,
        action: 'certificate.updated',
        changes,
        metadata: { certificateNumber: saved.certificateNumber },
        userId,
      });
    }
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const certificate = await this.findRaw(id);
    await this.certificateRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'certificate',
      entityId: id,
      action: 'certificate.deleted',
      metadata: { certificateNumber: certificate.certificateNumber },
      userId,
    });
  }

  async duplicate(id: string, certificateNumber?: string, userId?: string): Promise<OrganizationCertificate> {
    const duplicated = await duplicateEntity(this.certificateRepository, id, async (clone, original) => {
      delete clone.status;
      clone.certificateNumber = certificateNumber || `${original.certificateNumber}-Copy-${Date.now()}`;
      return clone;
    });
    await this.auditTrailService.log({
      entityType: 'certificate',
      entityId: duplicated.id,
      action: 'certificate.duplicated',
      metadata: { certificateNumber: duplicated.certificateNumber, sourceId: id },
      userId,
    });
    return duplicated;
  }

  async bulkUpdateStatus(ids: string[], status: CertificateStatus, userId?: string): Promise<{ affected: number }> {
    const result = await this.certificateRepository.update(ids, { status });
    await this.auditTrailService.log({
      entityType: 'certificate',
      entityId: ids.join(','),
      action: 'certificate.bulk_status_updated',
      changes: { status, ids },
      userId,
    });
    return { affected: result.affected ?? 0 };
  }

  async updateStatus(id: string, status: CertificateStatus, userId?: string): Promise<OrganizationCertificate> {
    const certificate = await this.findRaw(id);
    const oldStatus = certificate.status;
    certificate.status = status;
    const saved = await this.certificateRepository.save(certificate);
    await this.auditTrailService.log({
      entityType: 'certificate',
      entityId: id,
      action: 'certificate.status_changed',
      changes: { status: { from: oldStatus, to: status } },
      metadata: { certificateNumber: saved.certificateNumber },
      userId,
    });
    return saved;
  }

  async getStats() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const in30Days = new Date(now.getTime() + 30 * MS_PER_DAY).toISOString().split('T')[0];
    const in90Days = new Date(now.getTime() + 90 * MS_PER_DAY).toISOString().split('T')[0];

    const activeStatus = 'active' as const;
    const expiredStatus = 'expired' as const;

    const [total, active, expired, suspended, withdrawn] = await Promise.all([
      this.certificateRepository.count(),
      this.certificateRepository.count({ where: { status: activeStatus } }),
      this.certificateRepository.count({ where: { status: expiredStatus } }),
      this.certificateRepository.count({ where: { status: 'suspended' as const } }),
      this.certificateRepository.count({ where: { status: 'withdrawn' as const } }),
    ]);

    const [expiringSoon, expiringQuarter, withoutExpiry, avgResult] = await Promise.all([
      this.certificateRepository.count({
        where: {
          status: activeStatus,
          expiryDate: Between(new Date(today), new Date(in30Days)),
        },
      }),
      this.certificateRepository.count({
        where: {
          status: activeStatus,
          expiryDate: Between(new Date(today), new Date(in90Days)),
        },
      }),
      this.certificateRepository.count({
        where: { status: activeStatus, expiryDate: IsNull() },
      }),
      this.certificateRepository
        .createQueryBuilder('cert')
        .select('AVG(cert.expiryDate - CURRENT_DATE)', 'avg')
        .where('cert.status = :status', { status: activeStatus })
        .andWhere('cert.expiryDate IS NOT NULL')
        .getRawOne<{ avg: string | null }>(),
    ]);

    const avgRemainingDays = avgResult?.avg != null ? Math.round(parseFloat(avgResult.avg)) : null;

    return { total, active, expired, suspended, withdrawn, expiringSoon, expiringQuarter, withoutExpiry, avgRemainingDays };
  }
}
