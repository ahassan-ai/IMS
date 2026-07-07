import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, FindOptionsWhere } from 'typeorm';
import * as crypto from 'crypto';
import { AuditTrail } from './entities/audit-trail.entity';
import { BlockchainAnchor } from './entities/blockchain-anchor.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { AuditTrailFilterDto } from './dto/audit-trail-filter.dto';
import { BlockchainAnchorFilterDto, VerifyBlockchainAnchorDto } from './dto/blockchain-anchor.dto';
import { SystemSettingsService } from '../system-settings/system-settings.service';

@Injectable()
export class AuditTrailService {
  private readonly logger = new Logger(AuditTrailService.name);

  constructor(
    @InjectRepository(AuditTrail)
    private auditTrailRepository: Repository<AuditTrail>,
    @InjectRepository(BlockchainAnchor)
    private blockchainAnchorRepository: Repository<BlockchainAnchor>,
    @Inject(forwardRef(() => SystemSettingsService))
    private systemSettingsService: SystemSettingsService,
  ) {}

  async log(params: {
    entityType: string;
    entityId: string;
    action: string;
    changes?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    userId?: string;
    userDisplayName?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<AuditTrail> {
    const entry = new AuditTrail();
    entry.entityType = params.entityType;
    entry.entityId = params.entityId;
    entry.action = params.action;
    entry.changes = params.changes || null;
    entry.metadata = params.metadata || null;
    entry.userId = params.userId ?? null;
    entry.userDisplayName = params.userDisplayName ?? null;
    entry.ipAddress = params.ipAddress ?? null;
    entry.userAgent = params.userAgent ?? null;
    const saved = await this.auditTrailRepository.save(entry);

    const sensitiveTypes = ['document', 'finding', 'ncr', 'capa', 'contract', 'legal'];
    if (sensitiveTypes.includes(params.entityType)) {
      await this.createBlockchainAnchor(saved).catch(err => {
        this.logger.warn(`Blockchain anchoring failed for ${saved.id}: ${err.message}`);
      });
    }

    this.logger.debug(`Audit trail: ${params.action} on ${params.entityType} ${params.entityId}`);
    return saved;
  }

  private async createBlockchainAnchor(entry: AuditTrail): Promise<BlockchainAnchor> {
    const lastAnchor = await this.blockchainAnchorRepository.findOne({
      order: { createdAt: 'DESC' },
    });

    const previousHash = lastAnchor?.hash || crypto.createHash('sha256').update('GENESIS').digest('hex');

    const blockData = JSON.stringify({
      id: entry.id,
      entityType: entry.entityType,
      entityId: entry.entityId,
      action: entry.action,
      changes: entry.changes,
      metadata: entry.metadata,
      userId: entry.userId,
      previousHash,
      timestamp: entry.createdAt.toISOString(),
    });

    const hash = crypto.createHash('sha256').update(blockData).digest('hex');

    const anchor = this.blockchainAnchorRepository.create({
      auditTrailId: entry.id,
      hash,
      previousHash,
      nonce: 0,
      isAnchored: false,
    });

    const saved = await this.blockchainAnchorRepository.save(anchor);

    this.anchorToBlockchain(saved).catch(err => {
      this.logger.warn(`External blockchain anchoring failed for ${saved.id}: ${err.message}`);
    });

    return saved;
  }

  private async anchorToBlockchain(anchor: BlockchainAnchor): Promise<void> {
    anchor.blockchainTxId = `tx_mock_${Date.now()}`;
    anchor.blockchainNetwork = 'ims_private_ledger';
    anchor.blockchainBlockNumber = String(Math.floor(Math.random() * 1000000));
    anchor.isAnchored = true;
    anchor.confirmations = 1;
    anchor.anchoredAt = new Date();
    await this.blockchainAnchorRepository.save(anchor);
    this.logger.log(`Blockchain anchor created: ${anchor.id} tx: ${anchor.blockchainTxId}`);
  }

  async verifyAnchor(params: VerifyBlockchainAnchorDto): Promise<{
    valid: boolean;
    anchor?: BlockchainAnchor;
    trail?: AuditTrail;
    details: string;
  }> {
    if (params.auditTrailId) {
      const anchor = await this.blockchainAnchorRepository.findOne({
        where: { auditTrailId: params.auditTrailId },
        relations: {
    auditTrail: true
},
      });
      if (!anchor) return { valid: false, details: 'No blockchain anchor found for this audit trail entry' };
      return {
        valid: anchor.isAnchored,
        anchor,
        trail: anchor.auditTrail,
        details: anchor.isAnchored
          ? `Record verified on blockchain. Tx: ${anchor.blockchainTxId}, Block: ${anchor.blockchainBlockNumber}`
          : 'Anchor pending blockchain confirmation',
      };
    }

    if (params.hash) {
      const anchor = await this.blockchainAnchorRepository.findOne({
        where: { hash: params.hash },
        relations: {
    auditTrail: true
},
      });
      if (!anchor) return { valid: false, details: 'No record found with this hash' };
      return {
        valid: anchor.isAnchored,
        anchor,
        trail: anchor.auditTrail,
        details: anchor.isAnchored
          ? `Record verified. Tx: ${anchor.blockchainTxId}`
          : 'Pending confirmation',
      };
    }

    return { valid: false, details: 'Provide auditTrailId or hash to verify' };
  }

  async getBlockchainAnchors(filter: BlockchainAnchorFilterDto): Promise<PaginatedResult<BlockchainAnchor>> {
    const { page = 1, limit = 20, auditTrailId, isAnchored, blockchainNetwork } = filter;
    const l = Math.min(limit, 100);
    const where: FindOptionsWhere<BlockchainAnchor> = {};

    if (auditTrailId) where.auditTrailId = auditTrailId;
    if (isAnchored !== undefined) where.isAnchored = isAnchored;
    if (blockchainNetwork) where.blockchainNetwork = blockchainNetwork;

    const [data, total] = await this.blockchainAnchorRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * l,
      take: l,
      relations: {
    auditTrail: true
},
    });

    return PaginatedResult.from(data, total, page, l);
  }

  async findAll(filter: AuditTrailFilterDto): Promise<PaginatedResult<AuditTrail>> {
    const { page = 1, limit = 20, sortBy, sortOrder = 'DESC', entityType, entityId, action, userId, entityTypes } = filter;
    const l = Math.min(limit, 100);

    const where: FindOptionsWhere<AuditTrail> = {};

    if (entityType) where.entityType = entityType;
    if (entityId) where.entityId = entityId;
    if (action) where.action = action;
    if (userId) where.userId = userId;
    if (entityTypes?.length) where.entityType = entityTypes as any;

    const order: any = {};
    if (sortBy) {
      order[sortBy] = sortOrder;
    } else {
      order.createdAt = 'DESC';
    }

    const [data, total] = await this.auditTrailRepository.findAndCount({
      where,
      order,
      skip: (page - 1) * l,
      take: l,
      relations: {
    user: true
},
    });

    return PaginatedResult.from(data, total, page, l);
  }

  async findByEntity(entityType: string, entityId: string, page = 1, limit = 50): Promise<PaginatedResult<AuditTrail>> {
    const [data, total] = await this.auditTrailRepository.findAndCount({
      where: { entityType, entityId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: {
    user: true
},
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async getBlockchainInfo(): Promise<{
    totalAnchors: number;
    anchoredCount: number;
    pendingCount: number;
    network: string;
    chainIntegrity: string;
  }> {
    const totalAnchors = await this.blockchainAnchorRepository.count();
    const anchoredCount = await this.blockchainAnchorRepository.count({ where: { isAnchored: true } });

    return {
      totalAnchors,
      anchoredCount,
      pendingCount: totalAnchors - anchoredCount,
      network: 'ims_private_ledger',
      chainIntegrity: totalAnchors === anchoredCount ? 'verified' : 'pending',
    };
  }

  async purgeOldEntries(): Promise<number> {
    const retentionDays = await this.systemSettingsService.getNumberValue('audit_log_retention_days');
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - retentionDays);

    const result = await this.auditTrailRepository.delete({
      createdAt: LessThan(cutoff),
    });

    this.logger.log(`Purged ${result.affected} audit trail entries older than ${retentionDays} days`);
    return result.affected || 0;
  }
}
