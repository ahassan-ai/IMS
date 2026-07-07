import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ChecklistsController } from './checklists.controller';
import { ChecklistsService } from './checklists.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('ChecklistsController (integration)', () => {
  let app: INestApplication;
  const checklistsService = {
    createTemplate: jest.fn(),
    findAllTemplates: jest.fn(),
    findOneTemplate: jest.fn(),
    updateTemplate: jest.fn(),
    removeTemplate: jest.fn(),
    cloneTemplate: jest.fn(),
    addSection: jest.fn(),
    updateSection: jest.fn(),
    removeSection: jest.fn(),
    addQuestion: jest.fn(),
    updateQuestion: jest.fn(),
    removeQuestion: jest.fn(),
    createResponse: jest.fn(),
    submitBulkResponses: jest.fn(),
    updateResponse: jest.fn(),
    getResponsesByAudit: jest.fn(),
    addEvidence: jest.fn(),
    removeEvidence: jest.fn(),
  };

  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ChecklistsController],
      providers: [
        { provide: ChecklistsService, useValue: checklistsService },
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

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /checklists/templates should create', () => {
    checklistsService.createTemplate.mockResolvedValue({ id: 't1' });
    return request(app.getHttpServer()).post('/checklists/templates').send({ name: 'Template', questions: [] }).expect(201);
  });

  it('GET /checklists/templates should list', () => {
    checklistsService.findAllTemplates.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/checklists/templates').expect(200);
  });

  it('GET /checklists/templates/:id should return one', () => {
    checklistsService.findOneTemplate.mockResolvedValue({ id: 't1' });
    return request(app.getHttpServer()).get('/checklists/templates/1').expect(200);
  });

  it('PATCH /checklists/templates/:id should update', () => {
    checklistsService.updateTemplate.mockResolvedValue({ id: 't1' });
    return request(app.getHttpServer()).patch('/checklists/templates/1').send({ name: 'Updated' }).expect(200);
  });

  it('DELETE /checklists/templates/:id should delete', () => {
    checklistsService.removeTemplate.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/checklists/templates/1').expect(200);
  });

  it('POST /checklists/templates/:id/clone should clone', () => {
    checklistsService.cloneTemplate.mockResolvedValue({ id: 't2' });
    return request(app.getHttpServer()).post('/checklists/templates/1/clone').send({ name: 'Clone' }).expect(201);
  });

  it('POST /checklists/templates/:templateId/sections should add section', () => {
    checklistsService.addSection.mockResolvedValue({ id: 's1' });
    return request(app.getHttpServer()).post('/checklists/templates/1/sections').send({ title: 'Section 1' }).expect(201);
  });

  it('PATCH /checklists/sections/:id should update', () => {
    checklistsService.updateSection.mockResolvedValue({ id: 's1' });
    return request(app.getHttpServer()).patch('/checklists/sections/1').send({ title: 'Updated' }).expect(200);
  });

  it('DELETE /checklists/sections/:id should delete', () => {
    checklistsService.removeSection.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/checklists/sections/1').expect(200);
  });

  it('POST /checklists/sections/:sectionId/questions should add question', () => {
    checklistsService.addQuestion.mockResolvedValue({ id: 'q1' });
    return request(app.getHttpServer()).post('/checklists/sections/1/questions').send({ text: 'Question?' }).expect(201);
  });

  it('DELETE /checklists/questions/:id should delete question', () => {
    checklistsService.removeQuestion.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/checklists/questions/1').expect(200);
  });

  it('POST /checklists/responses should create response', () => {
    checklistsService.createResponse.mockResolvedValue({ id: 'r1' });
    return request(app.getHttpServer()).post('/checklists/responses').send({ auditId: 'a1', questionId: 'q1', answer: 'Yes' }).expect(201);
  });

  it('POST /checklists/responses/bulk should submit bulk', () => {
    checklistsService.submitBulkResponses.mockResolvedValue([{ id: 'r1' }]);
    return request(app.getHttpServer()).post('/checklists/responses/bulk').send([]).expect(201);
  });

  it('GET /checklists/audits/:auditId/responses should list', () => {
    checklistsService.getResponsesByAudit.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/checklists/audits/1/responses').expect(200);
  });

  it('POST /checklists/responses/:responseId/evidence should add', () => {
    checklistsService.addEvidence.mockResolvedValue({ id: 'e1' });
    return request(app.getHttpServer()).post('/checklists/responses/1/evidence').send({ fileName: 'img.png', fileUrl: 'http://...' }).expect(201);
  });

  it('DELETE /checklists/evidence/:id should remove', () => {
    checklistsService.removeEvidence.mockResolvedValue(undefined);
    return request(app.getHttpServer()).delete('/checklists/evidence/1').expect(200);
  });
});
