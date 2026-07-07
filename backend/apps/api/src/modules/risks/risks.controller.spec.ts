import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { RisksController } from './risks.controller';
import { RisksService } from './risks.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('RisksController (integration)', () => {
  let app: INestApplication;
  const risksService = {
    createRisk: jest.fn(),
    findAllRisks: jest.fn(),
    findOneRisk: jest.fn(),
    updateRisk: jest.fn(),
    removeRisk: jest.fn(),
    escalateRisk: jest.fn(),
    linkFinding: jest.fn(),
    getRiskRegister: jest.fn(),
    createOpportunity: jest.fn(),
    findAllOpportunities: jest.fn(),
    findOneOpportunity: jest.fn(),
    createComplianceObligation: jest.fn(),
    findAllComplianceObligations: jest.fn(),
    findOneComplianceObligation: jest.fn(),
  };

  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [RisksController],
      providers: [
        { provide: RisksService, useValue: risksService },
        { provide: AuditTrailService, useValue: auditTrailService },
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

  it('POST /risks should create', () => {
    risksService.createRisk.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).post('/risks').send({ title: 'Risk 1', likelihood: 3, impact: 4 }).expect(201);
  });

  it('GET /risks should list', () => {
    risksService.findAllRisks.mockResolvedValue([{ id: '1' }]);
    return request(app.getHttpServer()).get('/risks').expect(200);
  });

  it('GET /risks/register should return register', () => {
    risksService.getRiskRegister.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/risks/register').expect(200);
  });

  it('GET /risks/:id should return one', () => {
    risksService.findOneRisk.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).get('/risks/1').expect(200);
  });

  it('PATCH /risks/:id should update', () => {
    risksService.updateRisk.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).patch('/risks/1').send({ title: 'Updated' }).expect(200);
  });

  it('DELETE /risks/:id should delete', () => {
    risksService.removeRisk.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/risks/1').expect(200);
  });

  it('POST /risks/:id/escalate should escalate', () => {
    risksService.escalateRisk.mockResolvedValue({ id: '1', escalated: true });
    return request(app.getHttpServer()).post('/risks/1/escalate').send({ reason: 'Critical' }).expect(201);
  });

  it('POST /risks/:id/link-finding should link finding', () => {
    risksService.linkFinding.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).post('/risks/1/link-finding').send({ findingId: 'f1' }).expect(201);
  });

  it('POST /risks/opportunities should create', () => {
    risksService.createOpportunity.mockResolvedValue({ id: 'o1' });
    return request(app.getHttpServer()).post('/risks/opportunities').send({ title: 'Opportunity' }).expect(201);
  });

  it('GET /risks/opportunities should list', () => {
    risksService.findAllOpportunities.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/risks/opportunities').expect(200);
  });

  it('GET /risks/opportunities/:id should return one', () => {
    risksService.findOneOpportunity.mockResolvedValue({ id: 'o1' });
    return request(app.getHttpServer()).get('/risks/opportunities/1').expect(200);
  });

  it('POST /risks/compliance-obligations should create', () => {
    risksService.createComplianceObligation.mockResolvedValue({ id: 'c1' });
    return request(app.getHttpServer()).post('/risks/compliance-obligations').send({ title: 'Obligation' }).expect(201);
  });

  it('GET /risks/compliance-obligations should list', () => {
    risksService.findAllComplianceObligations.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/risks/compliance-obligations').expect(200);
  });

  it('GET /risks/compliance-obligations/:id should return one', () => {
    risksService.findOneComplianceObligation.mockResolvedValue({ id: 'c1' });
    return request(app.getHttpServer()).get('/risks/compliance-obligations/1').expect(200);
  });
});
