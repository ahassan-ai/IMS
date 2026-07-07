import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ManagementReviewController } from './management-review.controller';
import { ManagementReviewService } from './management-review.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('ManagementReviewController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn(), addInput: jest.fn(), addOutput: jest.fn(), generateInputs: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ManagementReviewController],
      providers: [{ provide: ManagementReviewService, useValue: service }],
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

  it('POST /management-review', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/management-review').send({ title: 'MR', date: '2025-01-01' }).expect(201); });
  it('GET /management-review', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/management-review').expect(200); });
  it('GET /management-review/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/management-review/1').expect(200); });
  it('PATCH /management-review/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/management-review/1').send({ title: 'U' }).expect(200); });
  it('DELETE /management-review/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/management-review/1').expect(200); });
  it('POST /management-review/:id/inputs', () => { service.addInput.mockResolvedValue({ id: 'i1' }); return request(app.getHttpServer()).post('/management-review/1/inputs').send({ title: 'Input', description: 'Desc' }).expect(201); });
  it('POST /management-review/:id/outputs', () => { service.addOutput.mockResolvedValue({ id: 'o1' }); return request(app.getHttpServer()).post('/management-review/1/outputs').send({ title: 'Output', description: 'Desc' }).expect(201); });
  it('GET /management-review/:id/generate-inputs', () => { service.generateInputs.mockResolvedValue([]); return request(app.getHttpServer()).get('/management-review/1/generate-inputs').expect(200); });
});
