import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('SuppliersController (integration)', () => {
  let app: INestApplication;
  const suppliersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    duplicate: jest.fn(),
    remove: jest.fn(),
    addEvaluation: jest.fn(),
    findEvaluations: jest.fn(),
  };

  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [SuppliersController],
      providers: [
        { provide: SuppliersService, useValue: suppliersService },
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

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /suppliers', () => {
    it('should create a supplier and return in envelope', () => {
      const dto = { name: 'Acme Corp', email: 'acme@example.com' };
      suppliersService.create.mockResolvedValue({ id: 'sup-1', ...dto, supplierNumber: 'SUP-00001' });

      return request(app.getHttpServer())
        .post('/suppliers')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Acme Corp');
          expect(res.body.data.supplierNumber).toBe('SUP-00001');
        });
    });
  });

  describe('GET /suppliers', () => {
    it('should return paginated suppliers in envelope', () => {
      const suppliers = [{ id: 'sup-1', name: 'Acme Corp' }];
      const paginated = { data: suppliers, meta: { total: 1, page: 1, limit: 10, totalPages: 1 } };
      suppliersService.findAll.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/suppliers')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(suppliers);
          expect(res.body.meta.total).toBe(1);
        });
    });
  });

  describe('GET /suppliers/:id', () => {
    it('should return a supplier in envelope', () => {
      const supplier = { id: 'sup-1', name: 'Acme Corp' };
      suppliersService.findOne.mockResolvedValue(supplier);

      return request(app.getHttpServer())
        .get('/suppliers/sup-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Acme Corp');
        });
    });
  });

  describe('PUT /suppliers/:id', () => {
    it('should update a supplier', () => {
      suppliersService.update.mockResolvedValue({ id: 'sup-1', name: 'Updated Corp' });

      return request(app.getHttpServer())
        .put('/suppliers/sup-1')
        .send({ name: 'Updated Corp' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Updated Corp');
        });
    });
  });

  describe('POST /suppliers/:id/duplicate', () => {
    it('should duplicate a supplier', () => {
      suppliersService.duplicate.mockResolvedValue({ id: 'sup-2', name: 'Acme Corp (Copy)' });

      return request(app.getHttpServer())
        .post('/suppliers/sup-1/duplicate')
        .send({ name: 'Acme Corp (Copy)' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Acme Corp (Copy)');
        });
    });
  });

  describe('DELETE /suppliers/:id', () => {
    it('should delete a supplier', () => {
      suppliersService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/suppliers/sup-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('POST /suppliers/evaluations', () => {
    it('should add an evaluation', () => {
      const dto = { supplierId: 'sup-1', evaluationDate: '2026-06-01', totalScore: 85 };
      suppliersService.addEvaluation.mockResolvedValue({ id: 'eval-1', ...dto });

      return request(app.getHttpServer())
        .post('/suppliers/evaluations')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.totalScore).toBe(85);
        });
    });
  });

  describe('GET /suppliers/:id/evaluations', () => {
    it('should return evaluations for a supplier', () => {
      const evaluations = [{ id: 'eval-1', totalScore: 85 }];
      suppliersService.findEvaluations.mockResolvedValue(evaluations);

      return request(app.getHttpServer())
        .get('/suppliers/sup-1/evaluations')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(evaluations);
        });
    });
  });
});
