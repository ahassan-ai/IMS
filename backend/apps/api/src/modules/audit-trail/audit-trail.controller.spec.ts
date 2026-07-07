import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuditTrailController } from './audit-trail.controller';
import { AuditTrailService } from './audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('AuditTrailController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = {
    findAll: jest.fn(),
    findByEntity: jest.fn(),
    getBlockchainAnchors: jest.fn(),
    getBlockchainInfo: jest.fn(),
    verifyAnchor: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuditTrailController],
      providers: [{ provide: AuditTrailService, useValue: auditTrailService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /audit-trail', () => {
    it('should return paginated audit trail entries', () => {
      const entries = [{ id: 'audit-1', action: 'created', entityType: 'document' }];
      const paginated = { data: entries, meta: { total: 1, page: 1, limit: 20, totalPages: 1 } };
      auditTrailService.findAll.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/audit-trail')
        .query({ page: 1, limit: 20 })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(entries);
          expect(res.body.meta.total).toBe(1);
        });
    });

    it('should pass filter params to service', () => {
      const paginated = { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } };
      auditTrailService.findAll.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/audit-trail')
        .query({ entityType: 'document', action: 'created' })
        .expect(200)
        .expect(() => {
          expect(auditTrailService.findAll).toHaveBeenCalledWith(
            expect.objectContaining({ entityType: 'document', action: 'created' }),
          );
        });
    });
  });

  describe('GET /audit-trail/entity/:entityType/:entityId', () => {
    it('should return audit trail entries for a specific entity', () => {
      const entries = [{ id: 'audit-1', action: 'updated', entityType: 'document', entityId: 'doc-1' }];
      const paginated = { data: entries, meta: { total: 1, page: 1, limit: 50, totalPages: 1 } };
      auditTrailService.findByEntity.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/audit-trail/entity/document/doc-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(entries);
          expect(auditTrailService.findByEntity).toHaveBeenCalledWith('document', 'doc-1', 1, 50);
        });
    });
  });

  describe('GET /audit-trail/blockchain', () => {
    it('should return blockchain anchors', () => {
      const anchors = { data: [{ id: 'anchor-1', hash: 'abc123' }], meta: { total: 1, page: 1, limit: 20, totalPages: 1 } };
      auditTrailService.getBlockchainAnchors.mockResolvedValue(anchors);

      return request(app.getHttpServer())
        .get('/audit-trail/blockchain')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(anchors.data);
        });
    });
  });

  describe('GET /audit-trail/blockchain/info', () => {
    it('should return blockchain info', () => {
      const info = { totalAnchors: 100, anchoredCount: 95, pendingCount: 5, network: 'ims_private_ledger', chainIntegrity: 'pending' };
      auditTrailService.getBlockchainInfo.mockResolvedValue(info);

      return request(app.getHttpServer())
        .get('/audit-trail/blockchain/info')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.totalAnchors).toBe(100);
        });
    });
  });

  describe('POST /audit-trail/blockchain/verify', () => {
    it('should verify a blockchain anchor', () => {
      const result = { valid: true, details: 'Record verified on blockchain. Tx: tx_123' };
      auditTrailService.verifyAnchor.mockResolvedValue(result);

      return request(app.getHttpServer())
        .post('/audit-trail/blockchain/verify')
        .send({ auditTrailId: 'audit-1' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.valid).toBe(true);
        });
    });
  });
});
