import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('NotificationsController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), send: jest.fn(), findByUser: jest.fn(), markAsRead: jest.fn(), markAllAsRead: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        { provide: NotificationsService, useValue: service },
        { provide: AuditTrailService, useValue: { log: jest.fn() } },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /notifications', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/notifications').send({ userId: 'u1', message: 'Hi' }).expect(201); });
  it('POST /notifications/send', () => { service.send.mockResolvedValue({ sent: true }); return request(app.getHttpServer()).post('/notifications/send').send({ userId: 'u1', message: 'Hi' }).expect(201); });
  it('GET /notifications', () => { service.findByUser.mockResolvedValue([]); return request(app.getHttpServer()).get('/notifications').expect(200); });
  it('PATCH /notifications/:id/read', () => { service.markAsRead.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/notifications/1/read').expect(200); });
  it('PATCH /notifications/read-all', () => { service.markAllAsRead.mockResolvedValue({ success: true }); return request(app.getHttpServer()).patch('/notifications/read-all').expect(200); });
});
