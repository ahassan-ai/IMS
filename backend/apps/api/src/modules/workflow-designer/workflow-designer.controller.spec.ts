import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { WorkflowDesignerController } from './workflow-designer.controller';
import { WorkflowDesignerService } from './workflow-designer.service';
import { WorkflowInstanceService } from './workflow-instance.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('WorkflowDesignerController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };
  const designerService = {
    createDefinition: jest.fn(), findAllDefinitions: jest.fn(), findDefinitionById: jest.fn(),
    updateDefinition: jest.fn(), publishDefinition: jest.fn(), removeDefinition: jest.fn(),
    saveWorkflow: jest.fn(), createStage: jest.fn(), updateStage: jest.fn(), removeStage: jest.fn(),
    createTransition: jest.fn(), updateTransition: jest.fn(), removeTransition: jest.fn(),
  };
  const instanceService = {
    startInstance: jest.fn(), findAllInstances: jest.fn(), findInstancesByEntity: jest.fn(),
    findInstanceById: jest.fn(), executeTransition: jest.fn(), terminateInstance: jest.fn(), getInstanceHistory: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowDesignerController],
      providers: [
        { provide: WorkflowDesignerService, useValue: designerService },
        { provide: WorkflowInstanceService, useValue: instanceService },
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

  it('POST /workflows/definitions', () => { designerService.createDefinition.mockResolvedValue({ id: 'd1' }); return request(app.getHttpServer()).post('/workflows/definitions').send({ name: 'WF' }).expect(201); });
  it('GET /workflows/definitions', () => { designerService.findAllDefinitions.mockResolvedValue([]); return request(app.getHttpServer()).get('/workflows/definitions').expect(200); });
  it('GET /workflows/definitions/:id', () => { designerService.findDefinitionById.mockResolvedValue({ id: 'd1' }); return request(app.getHttpServer()).get('/workflows/definitions/1').expect(200); });
  it('PATCH /workflows/definitions/:id', () => { designerService.updateDefinition.mockResolvedValue({ id: 'd1' }); return request(app.getHttpServer()).patch('/workflows/definitions/1').send({ name: 'U' }).expect(200); });
  it('POST /workflows/definitions/:id/publish', () => { designerService.publishDefinition.mockResolvedValue({ id: 'd1' }); return request(app.getHttpServer()).post('/workflows/definitions/1/publish').expect(201); });
  it('DELETE /workflows/definitions/:id', () => { designerService.removeDefinition.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/workflows/definitions/1').expect(200); });
  it('POST /workflows/save', () => { designerService.saveWorkflow.mockResolvedValue({ id: 's1' }); return request(app.getHttpServer()).post('/workflows/save').send({ name: 'WF' }).expect(201); });
  it('POST /workflows/stages', () => { designerService.createStage.mockResolvedValue({ id: 's1' }); return request(app.getHttpServer()).post('/workflows/stages').send({ name: 'Stage 1', definitionId: 'd1' }).expect(201); });
  it('PATCH /workflows/stages/:id', () => { designerService.updateStage.mockResolvedValue({ id: 's1' }); return request(app.getHttpServer()).patch('/workflows/stages/1').send({ name: 'U' }).expect(200); });
  it('DELETE /workflows/stages/:id', () => { designerService.removeStage.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/workflows/stages/1').expect(200); });
  it('POST /workflows/transitions', () => { designerService.createTransition.mockResolvedValue({ id: 't1' }); return request(app.getHttpServer()).post('/workflows/transitions').send({ name: 'T', fromStageId: 's1', toStageId: 's2' }).expect(201); });
  it('PATCH /workflows/transitions/:id', () => { designerService.updateTransition.mockResolvedValue({ id: 't1' }); return request(app.getHttpServer()).patch('/workflows/transitions/1').send({ name: 'U' }).expect(200); });
  it('DELETE /workflows/transitions/:id', () => { designerService.removeTransition.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/workflows/transitions/1').expect(200); });
  it('POST /workflows/instances', () => { instanceService.startInstance.mockResolvedValue({ id: 'i1' }); return request(app.getHttpServer()).post('/workflows/instances').send({ definitionId: 'd1', entityType: 'finding', entityId: 'f1' }).expect(201); });
  it('GET /workflows/instances', () => { instanceService.findAllInstances.mockResolvedValue([]); return request(app.getHttpServer()).get('/workflows/instances').expect(200); });
  it('GET /workflows/instances/entity/:entityType/:entityId', () => { instanceService.findInstancesByEntity.mockResolvedValue([]); return request(app.getHttpServer()).get('/workflows/instances/entity/finding/1').expect(200); });
  it('GET /workflows/instances/:id', () => { instanceService.findInstanceById.mockResolvedValue({ id: 'i1' }); return request(app.getHttpServer()).get('/workflows/instances/1').expect(200); });
  it('POST /workflows/instances/:id/transition', () => { instanceService.executeTransition.mockResolvedValue({ id: 'i1' }); return request(app.getHttpServer()).post('/workflows/instances/1/transition').send({ transitionId: 't1', comment: 'OK' }).expect(201); });
  it('POST /workflows/instances/:id/terminate', () => { instanceService.terminateInstance.mockResolvedValue({ id: 'i1' }); return request(app.getHttpServer()).post('/workflows/instances/1/terminate').expect(201); });
  it('GET /workflows/instances/:id/history', () => { instanceService.getInstanceHistory.mockResolvedValue([]); return request(app.getHttpServer()).get('/workflows/instances/1/history').expect(200); });
});
