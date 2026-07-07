import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('ProjectsController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };
  const projectsService = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), duplicate: jest.fn(), remove: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        { provide: ProjectsService, useValue: projectsService },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true })
      .compile();
    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /projects', () => { projectsService.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/projects').send({ name: 'P1' }).expect(201); });
  it('GET /projects', () => { projectsService.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/projects').expect(200); });
  it('GET /projects/:id', () => { projectsService.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/projects/1').expect(200); });
  it('PATCH /projects/:id', () => { projectsService.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/projects/1').send({ name: 'U' }).expect(200); });
  it('DELETE /projects/:id', () => { projectsService.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/projects/1').expect(200); });
});
