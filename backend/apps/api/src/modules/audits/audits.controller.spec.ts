import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AuditsController } from './audits.controller';
import { AuditsService } from './audits.service';
import { AuditParticipantsService } from './audit-participants.service';
import { AuditReportService } from './audit-report.service';
import { AuditSubEntityService } from './audit-sub-entity.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('AuditsController (integration)', () => {
  let app: INestApplication;
  const auditsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    updateStatus: jest.fn(),
    duplicate: jest.fn(),
    getStats: jest.fn(),
  };
  const participantsService = {
    addAuditors: jest.fn(),
    addAuditees: jest.fn(),
    removeAuditor: jest.fn(),
    removeAuditee: jest.fn(),
    addClauses: jest.fn(),
  };
  const reportService = {
    getReport: jest.fn(),
  };
  const subEntityService = {
    getAgendas: jest.fn(),
    addAgenda: jest.fn(),
    updateAgenda: jest.fn(),
    removeAgenda: jest.fn(),
    addRisk: jest.fn(),
    updateRisk: jest.fn(),
    removeRisk: jest.fn(),
    addFollowUp: jest.fn(),
    getFollowUps: jest.fn(),
    updateFollowUp: jest.fn(),
    removeFollowUp: jest.fn(),
    addActivityLog: jest.fn(),
    getActivityLogs: jest.fn(),
    addAttachment: jest.fn(),
    getAttachments: jest.fn(),
    removeAttachment: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AuditsController],
      providers: [
        { provide: AuditsService, useValue: auditsService },
        { provide: AuditParticipantsService, useValue: participantsService },
        { provide: AuditReportService, useValue: reportService },
        { provide: AuditSubEntityService, useValue: subEntityService },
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

  describe('CRUD', () => {
    it('POST /audits should create', () => {
      auditsService.create.mockResolvedValue({ id: '1', title: 'Test' });
      return request(app.getHttpServer()).post('/audits').send({ title: 'Test', auditDate: '2025-01-01', scope: 'All' }).expect(201).expect((res) => { expect(res.body.success).toBe(true); });
    });

    it('GET /audits should return list', () => {
      auditsService.findAll.mockResolvedValue([{ id: '1' }]);
      return request(app.getHttpServer()).get('/audits').expect(200).expect((res) => { expect(res.body.data).toHaveLength(1); });
    });

    it('GET /audits/:id should return one', () => {
      auditsService.findOne.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).get('/audits/1').expect(200).expect((res) => { expect(res.body.data.id).toBe('1'); });
    });

    it('PATCH /audits/:id should update', () => {
      auditsService.update.mockResolvedValue({ id: '1', title: 'Updated' });
      return request(app.getHttpServer()).patch('/audits/1').send({ title: 'Updated' }).expect(200);
    });

    it('DELETE /audits/:id should delete', () => {
      auditsService.remove.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/audits/1').expect(200);
    });
  });

  describe('Sub-resources', () => {
    it('PATCH /audits/:id/status should update status', () => {
      auditsService.updateStatus.mockResolvedValue({ id: '1', status: 'in_progress' });
      return request(app.getHttpServer()).patch('/audits/1/status').send({ status: 'in_progress' }).expect(200);
    });

    it('POST /audits/:id/auditors should add auditors', () => {
      participantsService.addAuditors.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).post('/audits/1/auditors').send({ auditorIds: ['u1'] }).expect(201);
    });

    it('POST /audits/:id/clauses should add clauses', () => {
      participantsService.addClauses.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).post('/audits/1/clauses').send({ clauseIds: ['c1'] }).expect(201);
    });

    it('GET /audits/:id/report should return report', () => {
      reportService.getReport.mockResolvedValue({ summary: 'OK' });
      return request(app.getHttpServer()).get('/audits/1/report').expect(200);
    });
  });

  describe('Agendas', () => {
    it('POST /audits/:id/agendas should add agenda', () => {
      subEntityService.addAgenda.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).post('/audits/1/agendas').send({ title: 'Opening', duration: 30 }).expect(201);
    });

    it('PATCH /audits/:id/agendas/:agendaId should update', () => {
      subEntityService.updateAgenda.mockResolvedValue({ id: 'a1' });
      return request(app.getHttpServer()).patch('/audits/1/agendas/a1').send({ title: 'Updated' }).expect(200);
    });

    it('DELETE /audits/:id/agendas/:agendaId should remove', () => {
      subEntityService.removeAgenda.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/audits/1/agendas/a1').expect(200);
    });
  });

  describe('Risks', () => {
    it('POST /audits/:id/risks should add risk', () => {
      subEntityService.addRisk.mockResolvedValue({ id: 'r1' });
      return request(app.getHttpServer()).post('/audits/1/risks').send({ description: 'Risk', likelihood: 3, impact: 4 }).expect(201);
    });

    it('PATCH /audits/:id/risks/:riskId should update', () => {
      subEntityService.updateRisk.mockResolvedValue({ id: 'r1' });
      return request(app.getHttpServer()).patch('/audits/1/risks/r1').send({ description: 'Updated' }).expect(200);
    });

    it('DELETE /audits/:id/risks/:riskId should remove', () => {
      subEntityService.removeRisk.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/audits/1/risks/r1').expect(200);
    });
  });

  describe('Follow-ups', () => {
    it('POST /audits/:id/follow-ups should add', () => {
      subEntityService.addFollowUp.mockResolvedValue({ id: 'f1' });
      return request(app.getHttpServer()).post('/audits/1/follow-ups').send({ description: 'Follow', dueDate: '2025-02-01' }).expect(201);
    });

    it('GET /audits/:id/follow-ups should list', () => {
      subEntityService.getFollowUps.mockResolvedValue([{ id: 'f1' }]);
      return request(app.getHttpServer()).get('/audits/1/follow-ups').expect(200);
    });

    it('PATCH /audits/:id/follow-ups/:followUpId should update', () => {
      subEntityService.updateFollowUp.mockResolvedValue({ id: 'f1' });
      return request(app.getHttpServer()).patch('/audits/1/follow-ups/f1').send({ description: 'Updated' }).expect(200);
    });

    it('DELETE /audits/:id/follow-ups/:followUpId should remove', () => {
      subEntityService.removeFollowUp.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/audits/1/follow-ups/f1').expect(200);
    });
  });

  describe('Activity logs', () => {
    it('POST /audits/:id/activity-logs should add', () => {
      subEntityService.addActivityLog.mockResolvedValue({ id: 'l1' });
      return request(app.getHttpServer()).post('/audits/1/activity-logs').send({ action: 'Reviewed' }).expect(201);
    });

    it('GET /audits/:id/activity-logs should list', () => {
      subEntityService.getActivityLogs.mockResolvedValue([{ id: 'l1' }]);
      return request(app.getHttpServer()).get('/audits/1/activity-logs').expect(200);
    });
  });

  describe('Attachments', () => {
    it('POST /audits/:id/attachments should add', () => {
      subEntityService.addAttachment.mockResolvedValue({ id: 'a1' });
      return request(app.getHttpServer()).post('/audits/1/attachments').send({ fileName: 'doc.pdf', fileUrl: 'http://...' }).expect(201);
    });

    it('GET /audits/:id/attachments should list', () => {
      subEntityService.getAttachments.mockResolvedValue([{ id: 'a1' }]);
      return request(app.getHttpServer()).get('/audits/1/attachments').expect(200);
    });

    it('DELETE /audits/:id/attachments/:attachmentId should remove', () => {
      subEntityService.removeAttachment.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/audits/1/attachments/a1').expect(200);
    });
  });

  describe('Duplicate', () => {
    it('POST /audits/:id/duplicate should duplicate', () => {
      auditsService.duplicate.mockResolvedValue({ id: 'new-id', auditNumber: 'AUD-2026-0002' });
      return request(app.getHttpServer()).post('/audits/1/duplicate').expect(201);
    });
  });

  describe('Stats', () => {
    it('GET /audits/stats/summary should return stats', () => {
      auditsService.getStats.mockResolvedValue({ total: 10, byStatus: { draft: 5 }, byType: {}, upcoming: 2, overdue: 1 });
      return request(app.getHttpServer()).get('/audits/stats/summary').expect(200).expect((res) => {
        expect(res.body.data.total).toBe(10);
      });
    });
  });
});
