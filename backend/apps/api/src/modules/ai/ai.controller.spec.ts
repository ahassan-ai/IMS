import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('AiController (integration)', () => {
  let app: INestApplication;
  const service = { writeFinding: jest.fn(), suggestClauses: jest.fn(), generateNcr: jest.fn(), rootCauseAnalysis: jest.fn(), suggestCorrectiveAction: jest.fn(), predictRecurring: jest.fn(), generateAuditReport: jest.fn(), identifyHighRiskDepartments: jest.fn(), generateChecklist: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [{ provide: AiService, useValue: service }],
    }).overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true }).compile();
    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /ai/write-finding', () => { service.writeFinding.mockResolvedValue({ text: 'Finding' }); return request(app.getHttpServer()).post('/ai/write-finding').send({ context: 'Non-conformance in process X' }).expect(201); });
  it('POST /ai/suggest-clauses', () => { service.suggestClauses.mockResolvedValue([]); return request(app.getHttpServer()).post('/ai/suggest-clauses').send({ description: 'Issue' }).expect(201); });
  it('POST /ai/generate-ncr', () => { service.generateNcr.mockResolvedValue({ ncr: 'NCR' }); return request(app.getHttpServer()).post('/ai/generate-ncr').send({ description: 'Non-conformance' }).expect(201); });
  it('POST /ai/root-cause-analysis', () => { service.rootCauseAnalysis.mockResolvedValue({ analysis: 'Root cause' }); return request(app.getHttpServer()).post('/ai/root-cause-analysis').send({ description: 'Issue' }).expect(201); });
  it('POST /ai/suggest-corrective-action', () => { service.suggestCorrectiveAction.mockResolvedValue([]); return request(app.getHttpServer()).post('/ai/suggest-corrective-action').send({ description: 'Issue' }).expect(201); });
  it('POST /ai/predict-recurring', () => { service.predictRecurring.mockResolvedValue({ probability: 0.8 }); return request(app.getHttpServer()).post('/ai/predict-recurring').send({ findingIds: ['f1'] }).expect(201); });
  it('POST /ai/generate-audit-report', () => { service.generateAuditReport.mockResolvedValue({ report: 'Report' }); return request(app.getHttpServer()).post('/ai/generate-audit-report').send({ auditId: 'a1' }).expect(201); });
  it('POST /ai/identify-high-risk-departments', () => { service.identifyHighRiskDepartments.mockResolvedValue([]); return request(app.getHttpServer()).post('/ai/identify-high-risk-departments').send({}).expect(201); });
  it('POST /ai/generate-checklist', () => { service.generateChecklist.mockResolvedValue({ checklist: [] }); return request(app.getHttpServer()).post('/ai/generate-checklist').send({ scope: 'Internal audit' }).expect(201); });
});
