import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ApprovalMatrixController } from './approval-matrix.controller';
import { ApprovalMatrixService } from './approval-matrix.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('ApprovalMatrixController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), publish: jest.fn(), duplicate: jest.fn(), remove: jest.fn(), resolveMatrix: jest.fn(), createLevel: jest.fn(), updateLevel: jest.fn(), removeLevel: jest.fn(), addApprover: jest.fn(), removeApprover: jest.fn(), createRule: jest.fn(), updateRule: jest.fn(), removeRule: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ApprovalMatrixController],
      providers: [
        { provide: ApprovalMatrixService, useValue: service },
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

  it('POST /approval-matrices', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/approval-matrices').send({ name: 'M1' }).expect(201); });
  it('GET /approval-matrices', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/approval-matrices').expect(200); });
  it('GET /approval-matrices/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/approval-matrices/1').expect(200); });
  it('PATCH /approval-matrices/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/approval-matrices/1').send({ name: 'U' }).expect(200); });
  it('POST /approval-matrices/:id/publish', () => { service.publish.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/approval-matrices/1/publish').expect(201); });
  it('DELETE /approval-matrices/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/approval-matrices/1').expect(200); });
  it('POST /approval-matrices/resolve', () => { service.resolveMatrix.mockResolvedValue({ levels: [] }); return request(app.getHttpServer()).post('/approval-matrices/resolve').send({ entityType: 'finding', value: 1000 }).expect(201); });
  it('POST /approval-matrices/levels', () => { service.createLevel.mockResolvedValue({ id: 'l1' }); return request(app.getHttpServer()).post('/approval-matrices/levels').send({ matrixId: '1', name: 'L1' }).expect(201); });
  it('PATCH /approval-matrices/levels/:id', () => { service.updateLevel.mockResolvedValue({ id: 'l1' }); return request(app.getHttpServer()).patch('/approval-matrices/levels/1').send({ name: 'U' }).expect(200); });
  it('DELETE /approval-matrices/levels/:id', () => { service.removeLevel.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/approval-matrices/levels/1').expect(200); });
  it('POST /approval-matrices/levels/:levelId/approvers', () => { service.addApprover.mockResolvedValue({ id: 'a1' }); return request(app.getHttpServer()).post('/approval-matrices/levels/1/approvers').send({ userId: 'u1' }).expect(201); });
  it('DELETE /approval-matrices/approvers/:id', () => { service.removeApprover.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/approval-matrices/approvers/1').expect(200); });
  it('POST /approval-matrices/rules', () => { service.createRule.mockResolvedValue({ id: 'r1' }); return request(app.getHttpServer()).post('/approval-matrices/rules').send({ matrixId: '1', field: 'amount', operator: 'gt', value: '100' }).expect(201); });
  it('PATCH /approval-matrices/rules/:id', () => { service.updateRule.mockResolvedValue({ id: 'r1' }); return request(app.getHttpServer()).patch('/approval-matrices/rules/1').send({ value: '200' }).expect(200); });
  it('DELETE /approval-matrices/rules/:id', () => { service.removeRule.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/approval-matrices/rules/1').expect(200); });
});
