import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ApprovalsController } from './approvals.controller';
import { ApprovalsService } from './approvals.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('ApprovalsController (integration)', () => {
  let app: INestApplication;
  const approvalsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    approve: jest.fn(),
    reject: jest.fn(),
    remove: jest.fn(),
  };
  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ApprovalsController],
      providers: [
        { provide: ApprovalsService, useValue: approvalsService },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.use((req: any, res: any, next: any) => {
      req.user = { id: 'test-user' };
      next();
    });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /approvals', () => {
    it('should return approvals in envelope', () => {
      approvalsService.findAll.mockResolvedValue([{ id: '1', status: 'pending' }]);

      return request(app.getHttpServer())
        .get('/approvals')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toHaveLength(1);
        });
    });
  });

  describe('GET /approvals/:id', () => {
    it('should return an approval in envelope', () => {
      approvalsService.findOne.mockResolvedValue({ id: '1', status: 'pending' });

      return request(app.getHttpServer())
        .get('/approvals/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.id).toBe('1');
        });
    });
  });

  describe('POST /approvals', () => {
    it('should create and return in envelope', () => {
      approvalsService.create.mockResolvedValue({ id: '2', status: 'pending' });

      return request(app.getHttpServer())
        .post('/approvals')
        .send({ entityType: 'finding', entityId: 'f-1', requestedTo: 'user-2' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('PATCH /approvals/:id/approve', () => {
    it('should approve', () => {
      approvalsService.approve.mockResolvedValue({ id: '1', status: 'approved' });

      return request(app.getHttpServer())
        .patch('/approvals/1/approve')
        .send({ comment: 'Approved' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('PATCH /approvals/:id/reject', () => {
    it('should reject', () => {
      approvalsService.reject.mockResolvedValue({ id: '1', status: 'rejected' });

      return request(app.getHttpServer())
        .patch('/approvals/1/reject')
        .send({ reason: 'Not sufficient' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('DELETE /approvals/:id', () => {
    it('should delete', () => {
      approvalsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/approvals/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
