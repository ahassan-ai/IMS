import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getQueueToken } from '@nestjs/bull';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { Webhook } from './entities/webhook.entity';
import { WebhookDelivery } from './entities/webhook-delivery.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

import axios from 'axios';
jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

describe('WebhooksService', () => {
  let service: WebhooksService;
  let webhookRepository: jest.Mocked<Repository<Webhook>>;
  let deliveryRepository: jest.Mocked<Repository<WebhookDelivery>>;
  let webhookQueue: { add: jest.Mock };

  const mockWebhook = {
    id: 'wh-1',
    name: 'Test Webhook',
    url: 'https://example.com/hook',
    method: 'POST',
    secret: 'test-secret',
    events: ['audit.created'],
    headers: { 'X-Custom': 'value' },
    isActive: true,
    maxRetries: 3,
    timeoutMs: 30000,
    createdById: null,
    lastTriggeredAt: null,
    lastSuccessAt: null,
    lastFailureAt: null,
    lastErrorMessage: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as Webhook;

  const mockDelivery = {
    id: 'del-1',
    webhookId: 'wh-1',
    event: 'audit.created',
    payload: JSON.stringify({ test: true }),
    attemptNumber: 0,
    status: 'pending',
    createdAt: new Date(),
  } as unknown as WebhookDelivery;

  beforeEach(async () => {
    webhookQueue = { add: jest.fn().mockResolvedValue({ id: 'job-1' }) };

    const auditTrailService = { log: jest.fn().mockResolvedValue(undefined) };

    webhookRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as Webhook),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      remove: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<Repository<Webhook>>;

    deliveryRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as WebhookDelivery),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    } as unknown as jest.Mocked<Repository<WebhookDelivery>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebhooksService,
        { provide: getRepositoryToken(Webhook), useValue: webhookRepository },
        { provide: getRepositoryToken(WebhookDelivery), useValue: deliveryRepository },
        { provide: getQueueToken('webhooks'), useValue: webhookQueue },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).compile();

    service = module.get<WebhooksService>(WebhooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a webhook with provided secret', async () => {
      const dto = { name: 'New Webhook', url: 'https://example.com/hook', events: ['audit.created'], secret: 'my-secret' };
      webhookRepository.save.mockResolvedValue({ ...mockWebhook, ...dto } as Webhook);

      const result = await service.create(dto as any, 'user-1');

      expect(result.name).toBe('New Webhook');
      expect(webhookRepository.create).toHaveBeenCalledWith(expect.objectContaining({ secret: 'my-secret', createdById: 'user-1' }));
    });

    it('should generate a secret if not provided', async () => {
      const dto = { name: 'New Webhook', url: 'https://example.com/hook', events: ['audit.created'] };
      webhookRepository.save.mockResolvedValue({ ...mockWebhook, ...dto } as Webhook);

      const result = await service.create(dto as any);

      expect(result).toBeDefined();
      expect(webhookRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ secret: expect.any(String) }),
      );
    });

    it('should create without createdById', async () => {
      const dto = { name: 'New Webhook', url: 'https://example.com/hook', events: ['audit.created'] };
      webhookRepository.save.mockResolvedValue({ ...mockWebhook, ...dto } as Webhook);

      const result = await service.create(dto as any);

      expect(result.name).toBe('New Webhook');
    });
  });

  describe('findAll', () => {
    it('should return all webhooks ordered by createdAt desc', async () => {
      const webhooks = [mockWebhook];
      webhookRepository.find.mockResolvedValue(webhooks);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(webhookRepository.find).toHaveBeenCalledWith({ order: { createdAt: 'DESC' } });
    });
  });

  describe('findOne', () => {
    it('should return a webhook by id', async () => {
      webhookRepository.findOne.mockResolvedValue(mockWebhook);

      const result = await service.findOne('wh-1');

      expect(result.id).toBe('wh-1');
    });

    it('should throw NotFoundException for missing webhook', async () => {
      webhookRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a webhook', async () => {
      webhookRepository.findOne.mockResolvedValue(mockWebhook);
      webhookRepository.save.mockResolvedValue({ ...mockWebhook, name: 'Updated' } as Webhook);

      const result = await service.update('wh-1', { name: 'Updated' } as any);

      expect(result.name).toBe('Updated');
    });
  });

  describe('remove', () => {
    it('should remove a webhook', async () => {
      webhookRepository.findOne.mockResolvedValue(mockWebhook);

      await service.remove('wh-1');

      expect(webhookRepository.update).toHaveBeenCalledWith('wh-1', { deletedAt: expect.any(Date), deletedBy: undefined });
    });
  });

  describe('dispatch', () => {
    it('should dispatch to matching webhooks and queue delivery', async () => {
      const activeWebhooks = [mockWebhook];
      webhookRepository.find.mockResolvedValue(activeWebhooks);
      deliveryRepository.save.mockResolvedValue(mockDelivery);

      await service.dispatch('audit.created', { entityId: '123' });

      expect(webhookRepository.find).toHaveBeenCalledWith({ where: { isActive: true } });
      expect(deliveryRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ webhookId: 'wh-1', event: 'audit.created' }),
      );
      expect(webhookQueue.add).toHaveBeenCalledWith('deliver', expect.any(Object), expect.any(Object));
    });

    it('should not dispatch when no matching webhooks', async () => {
      webhookRepository.find.mockResolvedValue([mockWebhook]);

      await service.dispatch('unregistered.event', { entityId: '123' });

      expect(webhookQueue.add).not.toHaveBeenCalled();
    });

    it('should do nothing when no active webhooks', async () => {
      webhookRepository.find.mockResolvedValue([]);

      await service.dispatch('audit.created', { entityId: '123' });

      expect(webhookQueue.add).not.toHaveBeenCalled();
    });
  });

  describe('getDeliveries', () => {
    it('should return paginated deliveries', async () => {
      const deliveries = [mockDelivery];
      deliveryRepository.findAndCount.mockResolvedValue([deliveries, 1]);

      const result = await service.getDeliveries('wh-1', 1, 20);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(deliveryRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ where: { webhookId: 'wh-1' }, skip: 0, take: 20 }),
      );
    });

    it('should cap limit at 100', async () => {
      deliveryRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.getDeliveries('wh-1', 1, 200);

      expect(deliveryRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ take: 100 }),
      );
    });
  });

  describe('testWebhook', () => {
    it('should test a webhook and return result', async () => {
      webhookRepository.findOne.mockResolvedValue(mockWebhook);
      jest.spyOn(service as any, 'sendWebhook').mockResolvedValue({ success: true, statusCode: 200, duration: 100 });

      const result = await service.testWebhook('wh-1', 'audit.created', { test: true });

      expect(result.success).toBe(true);
    });
  });

  describe('sendWebhook', () => {
    it('should send a webhook and return success', async () => {
      mockedAxios.mockResolvedValue({ status: 200, data: { ok: true } });

      const result = await service.sendWebhook(mockWebhook, { test: true }, 'audit.created', true);

      expect(result.success).toBe(true);
      expect(result.statusCode).toBe(200);
    });

    it('should return error on failure', async () => {
      mockedAxios.mockRejectedValue(new Error('Connection refused'));

      const result = await service.sendWebhook(mockWebhook, { test: true }, 'audit.created', true);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Connection refused');
    });

    it('should add HMAC signature when secret is present', async () => {
      mockedAxios.mockResolvedValue({ status: 200, data: { ok: true } });

      const result = await service.sendWebhook(mockWebhook, { test: true }, 'audit.created', true);

      expect(result.success).toBe(true);
      expect(mockedAxios).toHaveBeenCalledWith(
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Webhook-Signature': expect.any(String),
          }),
        }),
      );
    });

    it('should update webhook status when not a test', async () => {
      mockedAxios.mockResolvedValue({ status: 200, data: { ok: true } });
      webhookRepository.save.mockResolvedValue(mockWebhook);

      await service.sendWebhook(mockWebhook, { test: true }, 'audit.created', false);

      expect(webhookRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ lastTriggeredAt: expect.any(Date), lastSuccessAt: expect.any(Date) }),
      );
    });
  });
});
