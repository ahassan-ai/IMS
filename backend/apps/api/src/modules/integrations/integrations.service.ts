import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErpConfiguration } from './entities/erp-configuration.entity';
import { IntegrationLog } from './entities/integration-log.entity';
import {
  SyncErpDto,
  ConfigureErpDto,
  UpdateErpConfigDto,
  IntegrationLogFilterDto,
} from './dto/integration.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import * as crypto from 'crypto';

@Injectable()
export class IntegrationsService {
  private readonly logger = new Logger(IntegrationsService.name);

  constructor(
    @InjectRepository(ErpConfiguration)
    private configRepository: Repository<ErpConfiguration>,
    @InjectRepository(IntegrationLog)
    private logRepository: Repository<IntegrationLog>,
    private configService: ConfigService,
    private auditTrailService: AuditTrailService,
  ) {}

  private encrypt(text: string): string {
    const algorithm = 'aes-256-cbc';
    const encryptionKey = this.configService.get<string>('ENCRYPTION_KEY');
    if (!encryptionKey) {
      throw new BadRequestException('ENCRYPTION_KEY is not configured');
    }
    const key = crypto.scryptSync(encryptionKey, 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  }

  async configure(dto: ConfigureErpDto, userId?: string): Promise<ErpConfiguration> {
    const existing = await this.configRepository.findOne({
      where: { systemName: dto.systemName },
    });
    let saved: ErpConfiguration;
    const isNew = !existing;
    if (existing) {
      existing.baseUrl = dto.baseUrl;
      existing.apiKeyEncrypted = this.encrypt(dto.apiKey);
      existing.syncFrequency = dto.syncFrequency ?? null;
      existing.isActive = dto.isActive ?? true;
      saved = await this.configRepository.save(existing);
    } else {
      const config = this.configRepository.create({
        systemName: dto.systemName,
        baseUrl: dto.baseUrl,
        apiKeyEncrypted: this.encrypt(dto.apiKey),
        syncFrequency: dto.syncFrequency ?? null,
        isActive: dto.isActive ?? true,
      });
      saved = await this.configRepository.save(config);
    }
    await this.auditTrailService.log({
      entityType: 'erp_configuration',
      entityId: saved.id,
      action: isNew ? 'erp_config.created' : 'erp_config.updated',
      userId,
    });
    return saved;
  }

  async getConfig(): Promise<ErpConfiguration[]> {
    return this.configRepository.find();
  }

  async updateConfig(id: string, dto: UpdateErpConfigDto, userId?: string): Promise<ErpConfiguration> {
    const config = await this.configRepository.findOne({ where: { id } });
    if (!config) throw new NotFoundException(`ERP config ${id} not found`);

    const changes: Record<string, unknown> = {};
    if (dto.baseUrl && dto.baseUrl !== config.baseUrl) { changes.baseUrl = { from: config.baseUrl, to: dto.baseUrl }; config.baseUrl = dto.baseUrl; }
    if (dto.apiKey) { changes.apiKey = { from: '***', to: '***' }; config.apiKeyEncrypted = this.encrypt(dto.apiKey); }
    if (dto.syncFrequency && dto.syncFrequency !== config.syncFrequency) { changes.syncFrequency = { from: config.syncFrequency, to: dto.syncFrequency }; config.syncFrequency = dto.syncFrequency; }
    if (dto.isActive !== undefined && dto.isActive !== config.isActive) { changes.isActive = { from: config.isActive, to: dto.isActive }; config.isActive = dto.isActive; }

    const saved = await this.configRepository.save(config);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'erp_configuration',
        entityId: saved.id,
        action: 'erp_config.updated',
        changes,
        userId,
      });
    }

    return saved;
  }

  async sync(dto: SyncErpDto, userId?: string): Promise<any> {
    const config = await this.configRepository.findOne({
      where: { isActive: true },
    });
    if (!config) throw new BadRequestException('No active ERP configuration found');

    this.logger.log(`Starting ERP sync: ${dto.entityType} (${dto.direction})`);

    const log = this.logRepository.create({
      configId: config.id,
      direction: dto.direction,
      endpoint: `/api/${dto.entityType}/sync`,
      payload: dto,
      status: 'in_progress',
    } as any);
    const savedLog = await this.logRepository.save(log) as any;

    try {
      const response = await this.callErpApi(config, dto);
      savedLog.status = 'success';
      savedLog.response = response;
      await this.logRepository.save(savedLog);

      config.lastSyncAt = new Date();
      await this.configRepository.save(config);

      await this.auditTrailService.log({
        entityType: 'integration_log',
        entityId: savedLog.id,
        action: 'erp_sync.executed',
        metadata: { direction: dto.direction, entityType: dto.entityType },
        userId,
      });

      return { success: true, message: `${dto.entityType} sync completed`, logId: savedLog.id };
    } catch (error: unknown) {
      savedLog.status = 'failed';
      savedLog.errorMessage = (error as { message?: string }).message;
      await this.logRepository.save(savedLog);

      await this.auditTrailService.log({
        entityType: 'integration_log',
        entityId: savedLog.id,
        action: 'erp_sync.executed',
        metadata: { direction: dto.direction, entityType: dto.entityType, error: (error as { message?: string }).message },
        userId,
      });

      throw new BadRequestException(`ERP sync failed: ${(error as { message?: string }).message}`);
    }
  }

  private async callErpApi(config: ErpConfiguration, dto: SyncErpDto): Promise<any> {
    this.logger.log(`Calling ERP at ${config.baseUrl} for ${dto.entityType}`);
    return {
      syncedEntity: dto.entityType,
      direction: dto.direction,
      recordsProcessed: 0,
      status: 'simulated',
      message: 'ERP adapter simulation - replace with actual API call',
    };
  }

  async getLogs(filter: IntegrationLogFilterDto): Promise<IntegrationLog[]> {
    const where: Record<string, unknown> = {};
    if (filter.status) where.status = filter.status;
    if (filter.direction) where.direction = filter.direction;
    return this.logRepository.find({
      where,
      relations: {
    config: true
},
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
