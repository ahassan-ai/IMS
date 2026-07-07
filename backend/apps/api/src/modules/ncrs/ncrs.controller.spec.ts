import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response, NextFunction } from 'express';
import request from 'supertest';
import { NcrsController } from './ncrs.controller';
import { NcrsService } from './ncrs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('NcrsController (integration)', () => {
  let app: INestApplication;
  const ncrsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    addInvestigation: jest.fn(),
    addVerification: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [NcrsController],
      providers: [{ provide: NcrsService, useValue: ncrsService }],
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

  describe('GET /ncrs', () => {
    it('should return NCRs in envelope', () => {
      const items = [{ id: '1', ncrNumber: 'NCR-001' }];
      ncrsService.findAll.mockResolvedValue(items);

      return request(app.getHttpServer())
        .get('/ncrs')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(items);
        });
    });
  });

  describe('GET /ncrs/:id', () => {
    it('should return an NCR in envelope', () => {
      const item = { id: '1', ncrNumber: 'NCR-001' };
      ncrsService.findOne.mockResolvedValue(item);

      return request(app.getHttpServer())
        .get('/ncrs/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.id).toBe('1');
        });
    });
  });

  describe('POST /ncrs', () => {
    it('should create and return in envelope', () => {
      const dto = { findingId: 'f-1', riskLevel: 'major' };
      ncrsService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/ncrs')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('PATCH /ncrs/:id', () => {
    it('should update and return in envelope', () => {
      ncrsService.update.mockResolvedValue({ id: '1', status: 'closed' });

      return request(app.getHttpServer())
        .patch('/ncrs/1')
        .send({ description: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('PATCH /ncrs/:id/status', () => {
    it('should update status', () => {
      ncrsService.updateStatus.mockResolvedValue({ id: '1', status: 'in_progress' });

      return request(app.getHttpServer())
        .patch('/ncrs/1/status')
        .send({ status: 'in_progress' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('POST /ncrs/:id/investigation', () => {
    it('should add investigation', () => {
      ncrsService.addInvestigation.mockResolvedValue({ id: 'i-1' });

      return request(app.getHttpServer())
        .post('/ncrs/1/investigation')
        .send({ rootCause: 'Human error' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('DELETE /ncrs/:id', () => {
    it('should delete an NCR', () => {
      ncrsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/ncrs/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
