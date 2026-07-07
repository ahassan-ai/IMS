import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { CalibrationRecord } from './entities/calibration-record.entity';
import { CreateAssetDto, UpdateAssetDto, CreateCalibrationRecordDto } from './dto/asset-management.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class AssetManagementService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
    @InjectRepository(CalibrationRecord)
    private calibrationRepository: Repository<CalibrationRecord>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateAssetNumber(): Promise<string> {
    const last = await this.assetRepository.createQueryBuilder('a').select('a.assetNumber').orderBy('a.assetNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.assetNumber.split('-')[1], 10) + 1 : 1;
    return `AST-${String(nextSeq).padStart(5, '0')}`;
  }

  private async generateCalibrationNumber(): Promise<string> {
    const last = await this.calibrationRepository.createQueryBuilder('c').select('c.calibrationNumber').orderBy('c.calibrationNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.calibrationNumber.split('-')[1], 10) + 1 : 1;
    return `CAL-${String(nextSeq).padStart(5, '0')}`;
  }

  async createAsset(dto: CreateAssetDto, userId?: string): Promise<Asset> {
    const asset = this.assetRepository.create({ ...dto, assetNumber: await this.generateAssetNumber() });
    const saved = await this.assetRepository.save(asset);

    await this.auditTrailService.log({
      entityType: 'asset',
      entityId: saved.id,
      action: 'asset.created',
      metadata: { name: saved.name, assetNumber: saved.assetNumber },
      userId,
    });

    return saved;
  }

  async findAllAssets(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.assetRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneAsset(id: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id }, relations: {
    department: true,
    owner: true,
    calibrations: true
} });
    if (!asset) throw new NotFoundException(`Asset ${id} not found`);
    return asset;
  }

  async updateAsset(id: string, dto: UpdateAssetDto, userId?: string): Promise<Asset> {
    const asset = await this.findOneAsset(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (asset as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(asset, dto);
    const saved = await this.assetRepository.save(asset);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'asset',
        entityId: id,
        action: 'asset.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }

    return saved;
  }

  async duplicateAsset(id: string, name?: string, userId?: string): Promise<Asset> {
    const duplicated = await duplicateEntity(this.assetRepository, id, (clone) => {
      if (name) clone.name = name;
      delete clone.assetNumber;
      clone.status = 'active';
      clone.isActive = true;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'asset',
      entityId: duplicated.id,
      action: 'asset.duplicated',
      metadata: { name: duplicated.name, sourceAssetId: id },
      userId,
    });

    return duplicated;
  }

  async removeAsset(id: string, userId?: string): Promise<void> {
    const asset = await this.assetRepository.findOne({ where: { id } });
    if (!asset) throw new NotFoundException(`Asset ${id} not found`);
    await this.assetRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'asset',
      entityId: id,
      action: 'asset.deleted',
      metadata: { name: asset.name },
      userId,
    });
  }

  async addCalibration(dto: CreateCalibrationRecordDto, userId?: string): Promise<CalibrationRecord> {
    const record = this.calibrationRepository.create({ ...dto, calibrationNumber: await this.generateCalibrationNumber() });
    const saved = await this.calibrationRepository.save(record);
    const updateData: Record<string, unknown> = { lastCalibrationDate: new Date(dto.calibrationDate) };
    if (dto.nextCalibrationDate) updateData.nextCalibrationDue = new Date(dto.nextCalibrationDate);
    await this.assetRepository.update(dto.assetId, updateData as any);

    await this.auditTrailService.log({
      entityType: 'calibration_record',
      entityId: saved.id,
      action: 'calibration_record.created',
      metadata: { assetId: dto.assetId, calibrationNumber: saved.calibrationNumber },
      userId,
    });

    return saved;
  }

  async findCalibrations(assetId: string): Promise<CalibrationRecord[]> {
    return this.calibrationRepository.find({ where: { assetId }, order: { calibrationDate: 'DESC' } });
  }
}
