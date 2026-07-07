import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DigitalSignature } from './entities/digital-signature.entity';
import { EsignatureProviderConfig } from './entities/esignature-provider-config.entity';
import { CreateDigitalSignatureDto } from './dto/digital-signature.dto';
import { SendEnvelopeDto } from './dto/esignature-provider.dto';
import { DocuSignProvider } from './providers/docusign.provider';
import { AdobeSignProvider } from './providers/adobe-sign.provider';
import { EsignatureProvider } from './providers/esignature-provider.interface';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class DigitalSignaturesService {
  private readonly logger = new Logger(DigitalSignaturesService.name);
  private providerMap: Map<string, EsignatureProvider>;

  constructor(
    @InjectRepository(DigitalSignature)
    private signatureRepository: Repository<DigitalSignature>,
    @InjectRepository(EsignatureProviderConfig)
    private providerConfigRepository: Repository<EsignatureProviderConfig>,
    private docusignProvider: DocuSignProvider,
    private adobeSignProvider: AdobeSignProvider,
    private auditTrailService: AuditTrailService,
  ) {
    this.providerMap = new Map();
    this.providerMap.set('docusign', this.docusignProvider);
    this.providerMap.set('adobe_sign', this.adobeSignProvider);
  }

  async create(dto: CreateDigitalSignatureDto, userId?: string): Promise<DigitalSignature> {
    const signature = this.signatureRepository.create({
      ...dto,
      signedAt: new Date(),
    });
    const saved = await this.signatureRepository.save(signature);
    await this.auditTrailService.log({
      entityType: 'digital_signature',
      entityId: saved.id,
      action: 'digital_signature.created',
      metadata: { sourceType: saved.sourceType, sourceId: saved.sourceId, signatureType: saved.signatureType },
      userId,
    });
    return saved;
  }

  async findBySource(sourceType: string, sourceId: string): Promise<DigitalSignature[]> {
    return this.signatureRepository.find({
      where: { sourceType, sourceId },
      relations: {
    user: true
},
      order: { signedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<DigitalSignature> {
    const sig = await this.signatureRepository.findOne({
      where: { id },
      relations: {
    user: true
},
    });
    if (!sig) throw new NotFoundException(`Digital signature ${id} not found`);
    return sig;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const sig = await this.findOne(id);
    await this.signatureRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'digital_signature',
      entityId: id,
      action: 'digital_signature.deleted',
      metadata: { sourceType: sig.sourceType, sourceId: sig.sourceId },
      userId,
    });
  }

  async getProviderConfigs(): Promise<EsignatureProviderConfig[]> {
    return this.providerConfigRepository.find();
  }

  async getActiveProviderConfig(provider?: string): Promise<EsignatureProviderConfig> {
    if (provider) {
      const config = await this.providerConfigRepository.findOne({
        where: { provider, isActive: true },
      });
      if (!config) throw new NotFoundException(`Active config for ${provider} not found`);
      return config;
    }
    const config = await this.providerConfigRepository.findOne({
      where: { isActive: true },
    });
    if (!config) throw new NotFoundException('No active eSignature provider config found');
    return config;
  }

  async saveProviderConfig(dto: any, userId?: string): Promise<EsignatureProviderConfig> {
    const existing = await this.providerConfigRepository.findOne({
      where: { provider: dto.provider },
    });
    if (existing) {
      const changes: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(dto)) {
        if (value !== undefined && (existing as any)[key] !== value) {
          changes[key] = key === 'clientSecret' || key === 'integrationKey' ? '[REDACTED]' : value;
        }
      }
      Object.assign(existing, dto);
      const saved = await this.providerConfigRepository.save(existing);
      if (Object.keys(changes).length > 0) {
        await this.auditTrailService.log({
          entityType: 'esignature_provider_config',
          entityId: saved.id,
          action: 'esignature_provider_config.updated',
          changes,
          metadata: { provider: saved.provider },
          userId,
        });
      }
      return saved;
    }
    const created = this.providerConfigRepository.create(dto) as unknown as EsignatureProviderConfig;
    const saved = await this.providerConfigRepository.save(created);
    await this.auditTrailService.log({
      entityType: 'esignature_provider_config',
      entityId: saved.id,
      action: 'esignature_provider_config.created',
      metadata: { provider: saved.provider },
      userId,
    });
    return saved;
  }

  async removeProviderConfig(id: string, userId?: string): Promise<void> {
    const config = await this.providerConfigRepository.findOne({ where: { id } });
    if (!config) throw new NotFoundException(`Provider config ${id} not found`);
    await this.providerConfigRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'esignature_provider_config',
      entityId: id,
      action: 'esignature_provider_config.deleted',
      metadata: { provider: config.provider },
      userId,
    });
  }

  async sendEnvelopeForSignature(dto: SendEnvelopeDto): Promise<any> {
    const config = await this.getActiveProviderConfig(dto.provider);
    const provider = this.providerMap.get(config.provider);
    if (!provider) throw new BadRequestException(`Unsupported provider: ${config.provider}`);

    const accessToken = await provider.getAccessToken(
      config.clientId,
      config.clientSecret,
      config.integrationKey,
    );

    const result = await provider.sendEnvelope({
      documentId: dto.sourceId,
      documentName: `${dto.sourceType}_${dto.sourceId}`,
      documentContent: Buffer.from('mock'),
      signerEmails: dto.signerEmails,
      signerNames: dto.signerEmails,
      message: dto.message,
      accessToken,
    });

    const signature = this.signatureRepository.create({
      sourceType: dto.sourceType,
      sourceId: dto.sourceId,
      signatureData: JSON.stringify(result),
      signatureType: 'advanced_electronic',
      signedAt: new Date(),
    });
    await this.signatureRepository.save(signature);

    return result;
  }

  async checkEnvelopeStatus(envelopeId: string, providerName: string): Promise<any> {
    const config = await this.getActiveProviderConfig(providerName);
    const provider = this.providerMap.get(config.provider);
    if (!provider) throw new BadRequestException(`Unsupported provider: ${config.provider}`);

    const accessToken = await provider.getAccessToken(
      config.clientId,
      config.clientSecret,
      config.integrationKey,
    );

    return provider.getEnvelopeStatus(envelopeId, accessToken, config.integrationKey);
  }

  async handleWebhook(provider: string, payload: any): Promise<void> {
    this.logger.log(`Webhook received from ${provider}: ${JSON.stringify(payload)}`);
  }
}
