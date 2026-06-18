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

  async configure(dto: ConfigureErpDto): Promise<ErpConfiguration> {
    const existing = await this.configRepository.findOne({
      where: { systemName: dto.systemName },
    });
    if (existing) {
      existing.baseUrl = dto.baseUrl;
      existing.apiKeyEncrypted = this.encrypt(dto.apiKey);
      existing.syncFrequency = dto.syncFrequency ?? null;
      existing.isActive = dto.isActive ?? true;
      return this.configRepository.save(existing);
    }
    const config = this.configRepository.create({
      systemName: dto.systemName,
      baseUrl: dto.baseUrl,
      apiKeyEncrypted: this.encrypt(dto.apiKey),
      syncFrequency: dto.syncFrequency ?? null,
      isActive: dto.isActive ?? true,
    });
    return this.configRepository.save(config);
  }

  async getConfig(): Promise<ErpConfiguration[]> {
    return this.configRepository.find();
  }

  async updateConfig(id: string, dto: UpdateErpConfigDto): Promise<ErpConfiguration> {
    const config = await this.configRepository.findOne({ where: { id } });
    if (!config) throw new NotFoundException(`ERP config ${id} not found`);
    if (dto.baseUrl) config.baseUrl = dto.baseUrl;
    if (dto.apiKey) config.apiKeyEncrypted = this.encrypt(dto.apiKey);
    if (dto.syncFrequency) config.syncFrequency = dto.syncFrequency;
    if (dto.isActive !== undefined) config.isActive = dto.isActive;
    return this.configRepository.save(config);
  }

  async sync(dto: SyncErpDto): Promise<any> {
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
    });
    const savedLog = await this.logRepository.save(log);

    try {
      const response = await this.callErpApi(config, dto);
      savedLog.status = 'success';
      savedLog.response = response;
      await this.logRepository.save(savedLog);

      config.lastSyncAt = new Date();
      await this.configRepository.save(config);

      return { success: true, message: `${dto.entityType} sync completed`, logId: savedLog.id };
    } catch (error: any) {
      savedLog.status = 'failed';
      savedLog.errorMessage = error.message;
      await this.logRepository.save(savedLog);
      throw new BadRequestException(`ERP sync failed: ${error.message}`);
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
    const where: any = {};
    if (filter.status) where.status = filter.status;
    if (filter.direction) where.direction = filter.direction;
    return this.logRepository.find({
      where,
      relations: ['config'],
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
