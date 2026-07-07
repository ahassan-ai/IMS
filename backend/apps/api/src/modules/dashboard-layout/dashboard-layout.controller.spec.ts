import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { DashboardLayoutController } from './dashboard-layout.controller';
import { DashboardLayoutService } from './dashboard-layout.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('DashboardLayoutController (integration)', () => {
  let app: INestApplication;
  const service = {
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByUser: jest.fn(),
    findDefault: jest.fn(),
  };
  const mockAuditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DashboardLayoutController],
      providers: [
        { provide: DashboardLayoutService, useValue: service },
        { provide: AuditTrailService, useValue: mockAuditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  describe('CRUD', () => {
    it('POST /dashboard-layouts should create', () => {
      service.create.mockResolvedValue({ id: '1', name: 'Test Layout' });
      return request(app.getHttpServer())
        .post('/dashboard-layouts')
        .send({ name: 'Test Layout' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.id).toBe('1');
        });
    });

    it('GET /dashboard-layouts should return list', () => {
      service.findByUser.mockResolvedValue([{ id: '1' }]);
      return request(app.getHttpServer())
        .get('/dashboard-layouts')
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toHaveLength(1);
        });
    });

    it('GET /dashboard-layouts/default should return default', () => {
      service.findDefault.mockResolvedValue({ id: '1', isDefault: true });
      return request(app.getHttpServer())
        .get('/dashboard-layouts/default')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.isDefault).toBe(true);
        });
    });

    it('PATCH /dashboard-layouts/:id should update', () => {
      service.update.mockResolvedValue({ id: '1', name: 'Updated' });
      return request(app.getHttpServer())
        .patch('/dashboard-layouts/1')
        .send({ name: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.data.name).toBe('Updated');
        });
    });

    it('DELETE /dashboard-layouts/:id should delete', () => {
      service.delete.mockResolvedValue(undefined);
      return request(app.getHttpServer())
        .delete('/dashboard-layouts/1')
        .expect(200);
    });
  });
});
