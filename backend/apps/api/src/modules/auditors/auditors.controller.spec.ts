import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuditorsController } from './auditors.controller';
import { AuditorsService } from './auditors.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('AuditorsController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn(), findAvailable: jest.fn(), getCertifications: jest.fn(), addCertification: jest.fn(), getTraining: jest.fn(), addTraining: jest.fn(), getCompetence: jest.fn(), addCompetence: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuditorsController],
      providers: [{ provide: AuditorsService, useValue: service }],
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

  it('POST /auditors', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/auditors').send({ name: 'John', email: 'j@test.com', certifications: [] }).expect(201); });
  it('GET /auditors', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/auditors').expect(200); });
  it('GET /auditors/available', () => { service.findAvailable.mockResolvedValue([]); return request(app.getHttpServer()).get('/auditors/available').expect(200); });
  it('GET /auditors/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/auditors/1').expect(200); });
  it('PATCH /auditors/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/auditors/1').send({ name: 'John U' }).expect(200); });
  it('DELETE /auditors/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/auditors/1').expect(200); });
  it('GET /auditors/:id/certifications', () => { service.getCertifications.mockResolvedValue([]); return request(app.getHttpServer()).get('/auditors/1/certifications').expect(200); });
  it('POST /auditors/:id/certifications', () => { service.addCertification.mockResolvedValue({ id: 'c1' }); return request(app.getHttpServer()).post('/auditors/1/certifications').send({ name: 'ISO 9001 Lead Auditor', issuer: 'IRCA' }).expect(201); });
  it('GET /auditors/:id/training', () => { service.getTraining.mockResolvedValue([]); return request(app.getHttpServer()).get('/auditors/1/training').expect(200); });
  it('POST /auditors/:id/training', () => { service.addTraining.mockResolvedValue({ id: 't1' }); return request(app.getHttpServer()).post('/auditors/1/training').send({ courseName: 'Internal Audit', provider: 'BSI' }).expect(201); });
  it('GET /auditors/:id/competence', () => { service.getCompetence.mockResolvedValue([]); return request(app.getHttpServer()).get('/auditors/1/competence').expect(200); });
  it('POST /auditors/:id/competence', () => { service.addCompetence.mockResolvedValue({ id: 'c1' }); return request(app.getHttpServer()).post('/auditors/1/competence').send({ skill: 'Auditing', level: 'Expert' }).expect(201); });
});
