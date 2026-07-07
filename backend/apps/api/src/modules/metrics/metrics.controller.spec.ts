import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { MetricsController } from './metrics.controller';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('MetricsController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.METRICS_API_KEY = 'test-metrics-key';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MetricsController],
      providers: [
        { provide: ConfigService, useValue: { get: jest.fn((key: string) => process.env[key]) } },
      ],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.METRICS_API_KEY;
  });

  it('GET /metrics should return prometheus metrics', () => {
    return request(app.getHttpServer()).get('/metrics').set('x-api-key', 'test-metrics-key').expect(200);
  });
});
