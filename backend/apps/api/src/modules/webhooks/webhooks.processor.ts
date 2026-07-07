import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import axios from 'axios';
import { WebhookDelivery } from './entities/webhook-delivery.entity';
import { Webhook } from './entities/webhook.entity';

interface WebhookJobData {
  deliveryId: string;
  webhookId: string;
  url: string;
  method: string;
  secret: string;
  headers: Record<string, string>;
  payload: Record<string, unknown>;
  maxRetries: number;
  timeoutMs: number;
  event: string;
}

@Processor('webhooks')
export class WebhooksProcessor {
  private readonly logger = new Logger(WebhooksProcessor.name);

  constructor(
    @InjectRepository(WebhookDelivery)
    private deliveryRepository: Repository<WebhookDelivery>,
    @InjectRepository(Webhook)
    private webhookRepository: Repository<Webhook>,
  ) {}

  @Process('deliver')
  async handleDelivery(job: Job<WebhookJobData>) {
    const { deliveryId, webhookId, url, method, secret, headers: customHeaders, payload, timeoutMs, event } = job.data;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Webhook-Event': event,
      'X-Webhook-Delivery': crypto.randomUUID(),
      ...(customHeaders || {}),
    };

    if (secret) {
      const signature = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
      headers['X-Webhook-Signature'] = signature;
    }

    await this.deliveryRepository.update(deliveryId, {
      attemptNumber: job.attemptsMade + 1,
      status: 'in_progress',
    });

    try {
      const response = await axios({
        method: method || 'POST',
        url,
        data: payload,
        headers,
        timeout: timeoutMs || 30000,
        validateStatus: () => true,
      });

      const isSuccess = response.status >= 200 && response.status < 300;

      await this.deliveryRepository.update(deliveryId, {
        status: isSuccess ? 'delivered' : 'failed',
        responseStatusCode: response.status,
        responseBody: JSON.stringify(response.data).slice(0, 5000),
        completedAt: new Date(),
      });

      const webhook = await this.webhookRepository.findOne({ where: { id: webhookId } });
      if (webhook) {
        webhook.lastTriggeredAt = new Date();
        if (isSuccess) {
          webhook.lastSuccessAt = new Date();
        } else {
          webhook.lastFailureAt = new Date();
          webhook.lastErrorMessage = `HTTP ${response.status}`;
        }
        await this.webhookRepository.save(webhook);
      }

      if (!isSuccess) {
        throw new Error(`Webhook returned HTTP ${response.status}`);
      }

      return { status: response.status };
    } catch (error: any) {
      await this.deliveryRepository.update(deliveryId, {
        status: 'failed',
        errorMessage: error.message?.slice(0, 2000),
        completedAt: new Date(),
      });

      const webhook = await this.webhookRepository.findOne({ where: { id: webhookId } });
      if (webhook) {
        webhook.lastFailureAt = new Date();
        webhook.lastErrorMessage = error.message?.slice(0, 500);
        await this.webhookRepository.save(webhook);
      }

      throw error;
    }
  }
}
