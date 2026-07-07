import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AttachmentsController } from './attachments.controller';
import { AttachmentsService } from './attachments.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('AttachmentsController (integration)', () => {
  let app: INestApplication;
  const service = { upload: jest.fn(), download: jest.fn(), remove: jest.fn() };
  const mockAuditTrailService = { log: jest.fn() };
  const mockReq = { user: { id: 'test-user' } };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AttachmentsController],
      providers: [
        { provide: AttachmentsService, useValue: service },
        { provide: AuditTrailService, useValue: mockAuditTrailService },
      ],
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

  it('DELETE /attachments/:id', () => {
    service.remove.mockResolvedValue(undefined);
    return request(app.getHttpServer())
      .delete('/attachments/1')
      .set('Authorization', 'Bearer test-token')
      .expect(200);
  });
});
