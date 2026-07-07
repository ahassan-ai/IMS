import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { DashboardRiskService } from './dashboard-risk.service';
import { DashboardGovernanceService } from './dashboard-governance.service';
import { DashboardCalendarService } from './dashboard-calendar.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('DashboardController (integration)', () => {
  let app: INestApplication;
  const dashboardService = {
    getKpis: jest.fn(),
    getAuditProgress: jest.fn(),
    getFindingsSummary: jest.fn(),
    getDepartmentPerformance: jest.fn(),
    getTrends: jest.fn(),
  };
  const riskService = {
    getRiskHeatmap: jest.fn(),
    getClauseHeatmap: jest.fn(),
  };
  const governanceService = {
    getExecutiveSummary: jest.fn(),
    getGovernanceKpis: jest.fn(),
    getImsPerformance: jest.fn(),
  };
  const calendarService = {
    getCalendar: jest.fn(),
    getOverdueItems: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: DashboardService, useValue: dashboardService },
        { provide: DashboardRiskService, useValue: riskService },
        { provide: DashboardGovernanceService, useValue: governanceService },
        { provide: DashboardCalendarService, useValue: calendarService },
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

  it('GET /dashboard/kpis', () => {
    dashboardService.getKpis.mockResolvedValue({ totalAudits: 42 });
    return request(app.getHttpServer()).get('/dashboard/kpis').expect(200);
  });

  it('GET /dashboard/audit-progress', () => {
    dashboardService.getAuditProgress.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/audit-progress').expect(200);
  });

  it('GET /dashboard/findings-summary', () => {
    dashboardService.getFindingsSummary.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/findings-summary').expect(200);
  });

  it('GET /dashboard/overdue-items', () => {
    calendarService.getOverdueItems.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/overdue-items').expect(200);
  });

  it('GET /dashboard/department-performance', () => {
    dashboardService.getDepartmentPerformance.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/department-performance').expect(200);
  });

  it('GET /dashboard/trends', () => {
    dashboardService.getTrends.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/trends').expect(200);
  });

  it('GET /dashboard/clause-heatmap', () => {
    riskService.getClauseHeatmap.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/clause-heatmap').expect(200);
  });

  it('GET /dashboard/calendar', () => {
    calendarService.getCalendar.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/calendar').expect(200);
  });

  it('GET /dashboard/risk-heatmap', () => {
    riskService.getRiskHeatmap.mockResolvedValue([]);
    return request(app.getHttpServer()).get('/dashboard/risk-heatmap').expect(200);
  });

  it('GET /dashboard/executive-summary', () => {
    governanceService.getExecutiveSummary.mockResolvedValue({ summary: 'OK' });
    return request(app.getHttpServer()).get('/dashboard/executive-summary').expect(200);
  });
});
