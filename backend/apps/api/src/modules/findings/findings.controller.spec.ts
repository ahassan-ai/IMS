import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response, NextFunction } from 'express';
import request from 'supertest';
import { FindingsController } from './findings.controller';
import { FindingsService } from './findings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('FindingsController (integration)', () => {
  let app: INestApplication;
  const findingsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByAudit: jest.fn(),
    findByDepartment: jest.fn(),
    update: jest.fn(),
    close: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [FindingsController],
      providers: [{ provide: FindingsService, useValue: findingsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.use((req: Request, _res: Response, next: NextFunction) => { req.user = { id: 'test-user' } as never; next(); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /findings', () => {
    it('should return findings in envelope', () => {
      const items = [{ id: '1', description: 'Test finding' }];
      findingsService.findAll.mockResolvedValue(items);

      return request(app.getHttpServer())
        .get('/findings')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(items);
        });
    });
  });

  describe('GET /findings/:id', () => {
    it('should return a finding in envelope', () => {
      const item = { id: '1', description: 'Test finding' };
      findingsService.findOne.mockResolvedValue(item);

      return request(app.getHttpServer())
        .get('/findings/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.id).toBe('1');
        });
    });
  });

  describe('POST /findings', () => {
    it('should create and return in envelope', () => {
      const dto = { description: 'New finding', severity: 'minor' };
      findingsService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/findings')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.description).toBe('New finding');
        });
    });
  });

  describe('PATCH /findings/:id', () => {
    it('should update and return in envelope', () => {
      findingsService.update.mockResolvedValue({ id: '1', description: 'Updated' });

      return request(app.getHttpServer())
        .patch('/findings/1')
        .send({ description: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('PATCH /findings/:id/close', () => {
    it('should close a finding', () => {
      findingsService.close.mockResolvedValue({ id: '1', status: 'closed' });

      return request(app.getHttpServer())
        .patch('/findings/1/close')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('DELETE /findings/:id', () => {
    it('should delete a finding', () => {
      findingsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/findings/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
