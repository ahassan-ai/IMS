import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { AdvancedReportingController } from './advanced-reporting.controller';
import { AdvancedReportingService } from './advanced-reporting.service';
import { ReportScheduleService } from './report-schedule.service';
import { ReportGenerationService } from './report-generation.service';
import { ReportDeliveryService } from './report-delivery.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('AdvancedReportingController (integration)', () => {
  let app: INestApplication;
  const service = { getEntityTypes: jest.fn(), getEntityFields: jest.fn(), getDefinitions: jest.fn(), getDefinition: jest.fn(), createDefinition: jest.fn(), updateDefinition: jest.fn(), deleteDefinition: jest.fn(), getExecutions: jest.fn() };
  const scheduleService = { getSchedules: jest.fn(), createSchedule: jest.fn(), updateSchedule: jest.fn(), deleteSchedule: jest.fn() };
  const generationService = { generateReport: jest.fn() };
  const deliveryService = { emailReport: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AdvancedReportingController],
      providers: [
        { provide: AdvancedReportingService, useValue: service },
        { provide: ReportScheduleService, useValue: scheduleService },
        { provide: ReportGenerationService, useValue: generationService },
        { provide: ReportDeliveryService, useValue: deliveryService },
        { provide: AuditTrailService, useValue: { log: jest.fn() } },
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

  it('GET /advanced-reports/entity-types', () => { service.getEntityTypes.mockResolvedValue([]); return request(app.getHttpServer()).get('/advanced-reports/entity-types').expect(200); });
  it('GET /advanced-reports/entity-fields/:entityType', () => { service.getEntityFields.mockResolvedValue([]); return request(app.getHttpServer()).get('/advanced-reports/entity-fields/finding').expect(200); });
  it('GET /advanced-reports/definitions', () => { service.getDefinitions.mockResolvedValue([]); return request(app.getHttpServer()).get('/advanced-reports/definitions').expect(200); });
  it('GET /advanced-reports/definitions/:id', () => { service.getDefinition.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/advanced-reports/definitions/1').expect(200); });
  it('POST /advanced-reports/definitions', () => { service.createDefinition.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/advanced-reports/definitions').send({ name: 'R1', entityType: 'finding' }).expect(201); });
  it('PATCH /advanced-reports/definitions/:id', () => { service.updateDefinition.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/advanced-reports/definitions/1').send({ name: 'U' }).expect(200); });
  it('DELETE /advanced-reports/definitions/:id', () => { service.deleteDefinition.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/advanced-reports/definitions/1').expect(200); });
  it('GET /advanced-reports/schedules', () => { scheduleService.getSchedules.mockResolvedValue([]); return request(app.getHttpServer()).get('/advanced-reports/schedules').expect(200); });
  it('POST /advanced-reports/schedules', () => { scheduleService.createSchedule.mockResolvedValue({ id: 's1' }); return request(app.getHttpServer()).post('/advanced-reports/schedules').send({ name: 'S1', reportDefId: '1', cron: '0 0 * * *' }).expect(201); });
  it('PATCH /advanced-reports/schedules/:id', () => { scheduleService.updateSchedule.mockResolvedValue({ id: 's1' }); return request(app.getHttpServer()).patch('/advanced-reports/schedules/1').send({ name: 'U' }).expect(200); });
  it('DELETE /advanced-reports/schedules/:id', () => { scheduleService.deleteSchedule.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/advanced-reports/schedules/1').expect(200); });
  it('GET /advanced-reports/executions', () => { service.getExecutions.mockResolvedValue([]); return request(app.getHttpServer()).get('/advanced-reports/executions').expect(200); });
  it('POST /advanced-reports/generate', () => { generationService.generateReport.mockResolvedValue({ id: 'e1' }); return request(app.getHttpServer()).post('/advanced-reports/generate').send({ reportDefId: '1', format: 'pdf' }).expect(201); });
  it('POST /advanced-reports/executions/:id/email', () => { deliveryService.emailReport.mockResolvedValue({ sent: true }); return request(app.getHttpServer()).post('/advanced-reports/executions/1/email').send({ recipients: ['a@b.com'] }).expect(201); });
});
