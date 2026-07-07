import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { KnowledgeManagementController } from './knowledge-management.controller';
import { KnowledgeManagementService } from './knowledge-management.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('KnowledgeManagementController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn(), duplicate: jest.fn(), getCategories: jest.fn(), getRecent: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [KnowledgeManagementController],
      providers: [
        { provide: KnowledgeManagementService, useValue: service },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true }).compile();
    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /knowledge-management', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/knowledge-management').send({ title: 'Article', content: 'Content', category: 'guide' }).expect(201); });
  it('GET /knowledge-management', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/knowledge-management').expect(200); });
  it('GET /knowledge-management/categories', () => { service.getCategories.mockResolvedValue([]); return request(app.getHttpServer()).get('/knowledge-management/categories').expect(200); });
  it('GET /knowledge-management/recent', () => { service.getRecent.mockResolvedValue([]); return request(app.getHttpServer()).get('/knowledge-management/recent').expect(200); });
  it('GET /knowledge-management/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/knowledge-management/1').expect(200); });
  it('PATCH /knowledge-management/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/knowledge-management/1').send({ title: 'U' }).expect(200); });
  it('DELETE /knowledge-management/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/knowledge-management/1').expect(200); });
});
