import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Repository } from 'typeorm';
import { Queue } from 'bull';
import * as crypto from 'crypto';
import * as net from 'net';
import axios from 'axios';
import { Webhook } from './entities/webhook.entity';
import { WebhookDelivery } from './entities/webhook-delivery.entity';
import { CreateWebhookDto, UpdateWebhookDto } from './dto/webhook.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    @InjectRepository(Webhook)
    private webhookRepository: Repository<Webhook>,
    @InjectRepository(WebhookDelivery)
    private deliveryRepository: Repository<WebhookDelivery>,
    @InjectQueue('webhooks') private readonly webhookQueue: Queue,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateWebhookDto, userId?: string): Promise<Webhook> {
    let secret = dto.secret;
    if (!secret) {
      secret = crypto.randomBytes(32).toString('hex');
    }
    const webhook = this.webhookRepository.create({
      ...dto,
      secret,
      createdById: userId,
    });
    const saved = await this.webhookRepository.save(webhook);

    await this.auditTrailService.log({
      entityType: 'webhook',
      entityId: saved.id,
      action: 'webhook.created',
      metadata: { name: saved.name, url: saved.url },
      userId,
    });

    return saved;
  }

  async findAll(): Promise<Webhook[]> {
    return this.webhookRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Webhook> {
    const webhook = await this.webhookRepository.findOne({ where: { id } });
    if (!webhook) throw new NotFoundException('Webhook not found');
    return webhook;
  }

  async update(id: string, dto: UpdateWebhookDto, userId?: string): Promise<Webhook> {
    const webhook = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (webhook as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(webhook, dto);
    const saved = await this.webhookRepository.save(webhook);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'webhook',
        entityId: id,
        action: 'webhook.updated',
        changes,
        metadata: { name: saved.name },
        userId,
      });
    }

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const webhook = await this.findOne(id);
    await this.webhookRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'webhook',
      entityId: id,
      action: 'webhook.deleted',
      metadata: { name: webhook.name },
      userId,
    });
  }

  async dispatch(event: string, payload: Record<string, unknown>): Promise<void> {
    const webhooks = await this.webhookRepository.find({
      where: { isActive: true },
    });

    const matching = webhooks.filter(w => w.events.includes(event));
    if (matching.length === 0) return;

    this.logger.log(`Dispatching event '${event}' to ${matching.length} webhooks`);

    for (const webhook of matching) {
      const delivery = this.deliveryRepository.create({
        webhookId: webhook.id,
        event,
        payload: JSON.stringify(payload),
        attemptNumber: 0,
        status: 'pending',
      });
      const saved = await this.deliveryRepository.save(delivery);

      await this.webhookQueue.add(
        'deliver',
        {
          deliveryId: saved.id,
          webhookId: webhook.id,
          url: webhook.url,
          method: webhook.method,
          secret: webhook.secret,
          headers: webhook.headers,
          payload,
          maxRetries: webhook.maxRetries,
          timeoutMs: webhook.timeoutMs,
          event,
        },
        {
          attempts: Math.max(webhook.maxRetries, 1),
          backoff: { type: 'exponential', delay: 5000 },
          removeOnComplete: false,
          removeOnFail: false,
        },
      );
    }
  }

  async getDeliveries(webhookId: string, page = 1, limit = 20): Promise<any> {
    const [data, total] = await this.deliveryRepository.findAndCount({
      where: { webhookId },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
      skip: (page - 1) * limit,
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async testWebhook(webhookId: string, event: string, payload?: Record<string, unknown>): Promise<any> {
    const webhook = await this.findOne(webhookId);
    const testPayload = payload || { test: true, event, timestamp: new Date().toISOString() };
    return this.sendWebhook(webhook, testPayload, event, true);
  }

  private isPrivateHost(hostname: string): boolean {
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0' || hostname === '::1') {
      return true;
    }
    if (net.isIPv4(hostname)) {
      const parts = hostname.split('.').map(Number);
      if (parts[0] === 10) return true;
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
      if (parts[0] === 192 && parts[1] === 168) return true;
      if (parts[0] === 169 && parts[1] === 254) return true;
      if (parts[0] === 127) return true;
    }
    if (hostname.endsWith('.local') || hostname.endsWith('.internal')) return true;
    return false;
  }

  private validateUrl(urlStr: string): void {
    let parsed: URL;
    try {
      parsed = new URL(urlStr);
    } catch {
      throw new BadRequestException('Invalid webhook URL');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new BadRequestException('Webhook URL must use http or https protocol');
    }
    if (this.isPrivateHost(parsed.hostname)) {
      throw new BadRequestException('Webhook URL must not point to internal/private network addresses');
    }
  }

  async sendWebhook(
    webhook: Webhook,
    payload: Record<string, unknown>,
    event: string,
    isTest = false,
  ): Promise<any> {
    this.validateUrl(webhook.url);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Webhook-Event': event,
      'X-Webhook-Delivery': crypto.randomUUID(),
      ...(webhook.headers || {}),
    };

    if (webhook.secret) {
      const signature = crypto
        .createHmac('sha256', webhook.secret)
        .update(JSON.stringify(payload))
        .digest('hex');
      headers['X-Webhook-Signature'] = signature;
    }

    const startTime = Date.now();
    try {
      const response = await axios({
        method: webhook.method || 'POST',
        url: webhook.url,
        data: payload,
        headers,
        timeout: webhook.timeoutMs || 30000,
        validateStatus: () => true,
      });

      const duration = Date.now() - startTime;
      this.logger.log(`Webhook ${webhook.id} delivered in ${duration}ms (${response.status})`);

      if (!isTest) {
        webhook.lastTriggeredAt = new Date();
        webhook.lastSuccessAt = new Date();
        webhook.lastFailureAt = undefined as any;
        webhook.lastErrorMessage = undefined as any;
        await this.webhookRepository.save(webhook);
      }

      return {
        success: response.status >= 200 && response.status < 300,
        statusCode: response.status,
        body: response.data,
        duration,
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      const errorMessage = error.message || 'Unknown error';
      this.logger.warn(`Webhook ${webhook.id} failed: ${errorMessage}`);

      if (!isTest) {
        webhook.lastTriggeredAt = new Date();
        webhook.lastFailureAt = new Date();
        webhook.lastErrorMessage = errorMessage;
        await this.webhookRepository.save(webhook);
      }

      return {
        success: false,
        error: errorMessage,
        duration,
      };
    }
  }
}
