import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { DigitalSignaturesController } from './digital-signatures.controller';
import { DigitalSignaturesService } from './digital-signatures.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('DigitalSignaturesController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findBySource: jest.fn(), findOne: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DigitalSignaturesController],
      providers: [{ provide: DigitalSignaturesService, useValue: service }],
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

  it('POST /digital-signatures', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/digital-signatures').send({ sourceType: 'document', sourceId: 'd1', userId: 'u1', signature: 'sig' }).expect(201); });
  it('GET /digital-signatures', () => { service.findBySource.mockResolvedValue([]); return request(app.getHttpServer()).get('/digital-signatures').expect(200); });
  it('GET /digital-signatures/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/digital-signatures/1').expect(200); });
});
