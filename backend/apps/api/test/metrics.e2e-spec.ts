import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import request from 'supertest';
import { MetricsModule } from '../src/modules/metrics/metrics.module';

describe('Metrics (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.METRICS_API_KEY = 'test-metrics-key';
    process.env.NODE_ENV = 'test';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [MetricsModule, ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true })],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.METRICS_API_KEY;
  });

  describe('GET /api/v1/metrics', () => {
    it('should return 401 without API key', () => {
      return request(app.getHttpServer())
        .get('/api/v1/metrics')
        .expect(401);
    });

    it('should return 200 with valid API key', () => {
      return request(app.getHttpServer())
        .get('/api/v1/metrics')
        .set('X-API-Key', 'test-metrics-key')
        .expect(200)
        .expect((res) => {
          expect(res.text).toContain('# HELP');
        });
    });
  });
});
