import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { DocumentVersionService } from './document-version.service';
import { DocumentDistributionService } from './document-distribution.service';
import { DocumentLinkService } from './document-link.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('DocumentsController (integration)', () => {
  let app: INestApplication;
  const documentsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    updateStatus: jest.fn(),
    submitForReview: jest.fn(),
    getApprovals: jest.fn(),
    download: jest.fn(),
    getInventoryRegister: jest.fn(),
    getFormsRegister: jest.fn(),
    getRetentionRegister: jest.fn(),
    getDistributionRegister: jest.fn(),
    duplicate: jest.fn(),
  };
  const versionService = {
    addVersion: jest.fn(),
    getVersions: jest.fn(),
    compareVersions: jest.fn(),
  };
  const distributionService = {
    recordDistribution: jest.fn(),
    acknowledgeDistribution: jest.fn(),
    getDistributions: jest.fn(),
  };
  const linkService = {
    getLinks: jest.fn(),
    createLink: jest.fn(),
    removeLink: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DocumentsController],
      providers: [
        { provide: DocumentsService, useValue: documentsService },
        { provide: DocumentVersionService, useValue: versionService },
        { provide: DocumentDistributionService, useValue: distributionService },
        { provide: DocumentLinkService, useValue: linkService },
        { provide: AuditTrailService, useValue: { log: jest.fn() } },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; next(); });
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /documents should create', () => {
    documentsService.create.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).post('/documents').send({ title: 'Doc', type: 'procedure' }).expect(201);
  });

  it('GET /documents should return list', () => {
    documentsService.findAll.mockResolvedValue([{ id: '1' }]);
    return request(app.getHttpServer()).get('/documents').expect(200);
  });

  it('GET /documents/registers/inventory should return inventory', () => {
    documentsService.getInventoryRegister.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/registers/inventory').expect(200);
  });

  it('GET /documents/registers/forms should return forms', () => {
    documentsService.getFormsRegister.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/registers/forms').expect(200);
  });

  it('GET /documents/registers/retention should return retention', () => {
    documentsService.getRetentionRegister.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/registers/retention').expect(200);
  });

  it('GET /documents/registers/distribution should return distribution', () => {
    documentsService.getDistributionRegister.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/registers/distribution').expect(200);
  });

  it('POST /documents/distributions should record', () => {
    distributionService.recordDistribution.mockResolvedValue({ id: 'd1' });
    return request(app.getHttpServer()).post('/documents/distributions').send({ documentId: '1', recipientId: 'u1' }).expect(201);
  });

  it('PATCH /documents/distributions/:id/acknowledge should acknowledge', () => {
    distributionService.acknowledgeDistribution.mockResolvedValue({ id: 'd1' });
    return request(app.getHttpServer()).patch('/documents/distributions/1/acknowledge').expect(200);
  });

  it('GET /documents/distributions should list', () => {
    distributionService.getDistributions.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/distributions').expect(200);
  });

  it('GET /documents/:id should return one', () => {
    documentsService.findOne.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).get('/documents/1').expect(200);
  });

  it('PATCH /documents/:id should update', () => {
    documentsService.update.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).patch('/documents/1').send({ title: 'Updated' }).expect(200);
  });

  it('PATCH /documents/:id/status should update status', () => {
    documentsService.updateStatus.mockResolvedValue({ id: '1', status: 'approved' });
    return request(app.getHttpServer()).patch('/documents/1/status').send({ status: 'approved' }).expect(200);
  });

  it('DELETE /documents/:id should delete', () => {
    documentsService.remove.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/documents/1').expect(200);
  });

  it('POST /documents/:id/submit-review should submit', () => {
    documentsService.submitForReview.mockResolvedValue({ id: '1' });
    return request(app.getHttpServer()).post('/documents/1/submit-review').send({ requestedById: 'u1' }).expect(201);
  });

  it('GET /documents/:id/approvals should return approvals', () => {
    documentsService.getApprovals.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/1/approvals').expect(200);
  });

  it('GET /documents/:id/versions should list versions', () => {
    versionService.getVersions.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/1/versions').expect(200);
  });

  it('GET /documents/:id/links should list links', () => {
    linkService.getLinks.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/documents/1/links').expect(200);
  });

  it('POST /documents/:id/links should create link', () => {
    linkService.createLink.mockResolvedValue({ id: 'l1' });
    return request(app.getHttpServer()).post('/documents/1/links').send({ sourceType: 'audit', sourceId: '2' }).expect(201);
  });

  it('DELETE /documents/links/:linkId should remove link', () => {
    linkService.removeLink.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/documents/links/1').expect(200);
  });
});
