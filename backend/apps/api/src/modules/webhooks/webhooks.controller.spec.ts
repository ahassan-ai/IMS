import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('WebhooksController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };
  const webhooksService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getDeliveries: jest.fn(),
    testWebhook: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [WebhooksController],
      providers: [
        { provide: WebhooksService, useValue: webhooksService },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /webhooks', () => {
    it('should create a webhook', () => {
      const dto = { name: 'My Webhook', url: 'https://example.com/hook', events: ['audit.created'] };
      webhooksService.create.mockResolvedValue({ id: 'wh-1', ...dto, secret: 'mock-secret' });

      return request(app.getHttpServer())
        .post('/webhooks')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('My Webhook');
        });
    });
  });

  describe('GET /webhooks', () => {
    it('should return all webhooks', () => {
      const webhooks = [{ id: 'wh-1', name: 'My Webhook' }];
      webhooksService.findAll.mockResolvedValue(webhooks);

      return request(app.getHttpServer())
        .get('/webhooks')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(webhooks);
          expect(res.body.meta.total).toBe(1);
        });
    });
  });

  describe('GET /webhooks/:id', () => {
    it('should return a webhook', () => {
      webhooksService.findOne.mockResolvedValue({ id: 'wh-1', name: 'My Webhook' });

      return request(app.getHttpServer())
        .get('/webhooks/wh-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('My Webhook');
        });
    });
  });

  describe('PATCH /webhooks/:id', () => {
    it('should update a webhook', () => {
      webhooksService.update.mockResolvedValue({ id: 'wh-1', name: 'Updated Webhook' });

      return request(app.getHttpServer())
        .patch('/webhooks/wh-1')
        .send({ name: 'Updated Webhook' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Updated Webhook');
        });
    });
  });

  describe('DELETE /webhooks/:id', () => {
    it('should delete a webhook', () => {
      webhooksService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/webhooks/wh-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('GET /webhooks/:id/deliveries', () => {
    it('should return deliveries with pagination', () => {
      const deliveries = { data: [{ id: 'del-1', status: 'delivered' }], meta: { total: 1, page: 1, limit: 20, totalPages: 1 } };
      webhooksService.getDeliveries.mockResolvedValue(deliveries);

      return request(app.getHttpServer())
        .get('/webhooks/wh-1/deliveries?page=1&limit=20')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(deliveries.data);
        });
    });
  });

  describe('POST /webhooks/:id/test', () => {
    it('should test a webhook', () => {
      const testResult = { success: true, statusCode: 200, duration: 150 };
      webhooksService.testWebhook.mockResolvedValue(testResult);

      return request(app.getHttpServer())
        .post('/webhooks/wh-1/test')
        .send({ event: 'audit.created', payload: { test: true } })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.success).toBe(true);
        });
    });
  });
});
