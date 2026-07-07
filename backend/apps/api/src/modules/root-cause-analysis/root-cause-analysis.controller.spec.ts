import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { RootCauseAnalysisController } from './root-cause-analysis.controller';
import { RootCauseAnalysisService } from './root-cause-analysis.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('RootCauseAnalysisController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn() };
  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [RootCauseAnalysisController],
      providers: [
        { provide: RootCauseAnalysisService, useValue: service },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true }).compile();
    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /root-cause-analysis', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/root-cause-analysis').send({ sourceType: 'finding', sourceId: 'f1', description: 'RCA' }).expect(201); });
  it('GET /root-cause-analysis', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/root-cause-analysis').expect(200); });
  it('GET /root-cause-analysis/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/root-cause-analysis/1').expect(200); });
  it('PATCH /root-cause-analysis/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/root-cause-analysis/1').send({ description: 'U' }).expect(200); });
  it('DELETE /root-cause-analysis/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/root-cause-analysis/1').expect(200); });
});
