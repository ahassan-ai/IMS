import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('IntegrationsController (integration)', () => {
  let app: INestApplication;
  const service = { sync: jest.fn(), configure: jest.fn(), getConfig: jest.fn(), getLogs: jest.fn() };
  const auditTrailService = { log: jest.fn().mockResolvedValue({}) };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [IntegrationsController],
      providers: [
        { provide: IntegrationsService, useValue: service },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: (ctx: any) => { const req = ctx.switchToHttp().getRequest(); req.user = { id: 'test-user' }; return true; } })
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

  it('POST /integrations/erp/sync', () => { service.sync.mockResolvedValue({ synced: true }); return request(app.getHttpServer()).post('/integrations/erp/sync').send({ entityType: 'finding', entityIds: ['1'] }).expect(201); });
  it('POST /integrations/erp/config', () => { service.configure.mockResolvedValue({ configured: true }); return request(app.getHttpServer()).post('/integrations/erp/config').send({ apiUrl: 'http://erp', apiKey: 'key' }).expect(201); });
  it('GET /integrations/erp/config', () => { service.getConfig.mockResolvedValue({ apiUrl: 'http://erp' }); return request(app.getHttpServer()).get('/integrations/erp/config').expect(200); });
  it('GET /integrations/erp/logs', () => { service.getLogs.mockResolvedValue([]); return request(app.getHttpServer()).get('/integrations/erp/logs').expect(200); });
});
