import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuditProgramController } from './audit-program.controller';
import { AuditProgramService } from './audit-program.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('AuditProgramController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn(), generateSchedule: jest.fn(), getMatrix: jest.fn(), getResourceReport: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuditProgramController],
      providers: [{ provide: AuditProgramService, useValue: service }],
    }).overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true }).compile();
    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /audit-programs', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/audit-programs').send({ name: 'P1', year: 2025 }).expect(201); });
  it('GET /audit-programs', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/audit-programs').expect(200); });
  it('GET /audit-programs/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/audit-programs/1').expect(200); });
  it('PATCH /audit-programs/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/audit-programs/1').send({ name: 'U' }).expect(200); });
  it('DELETE /audit-programs/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/audit-programs/1').expect(200); });
  it('POST /audit-programs/:id/generate-schedule', () => { service.generateSchedule.mockResolvedValue({ generated: true }); return request(app.getHttpServer()).post('/audit-programs/1/generate-schedule').expect(201); });
  it('GET /audit-programs/:id/matrix', () => { service.getMatrix.mockResolvedValue([]); return request(app.getHttpServer()).get('/audit-programs/1/matrix').expect(200); });
  it('GET /audit-programs/:id/resource-report', () => { service.getResourceReport.mockResolvedValue({}); return request(app.getHttpServer()).get('/audit-programs/1/resource-report').expect(200); });
});
