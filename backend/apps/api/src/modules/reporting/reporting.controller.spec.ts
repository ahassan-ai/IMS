import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { ReportingController } from './reporting.controller';
import { ReportGeneratorService } from './report-generator.service';
import { ReportExportService } from './report-export.service';
import { DataImportService } from './data-import.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('ReportingController (integration)', () => {
  let app: INestApplication;
  const mockFn = jest.fn().mockResolvedValue([]);
  const mockGenerator = { generateAuditReport: mockFn, generateNcrReport: mockFn, generateCapaReport: mockFn, generateClauseComplianceReport: mockFn, generateDepartmentPerformanceReport: mockFn, generateAuditorPerformanceReport: mockFn, generateExecutiveSummary: mockFn };
  const mockExport = { exportReport: jest.fn().mockResolvedValue({ contentType: 'application/pdf', filename: 'report.pdf', content: Buffer.from('test') }) };
  const mockImport = {};

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ReportingController],
      providers: [
        { provide: ReportGeneratorService, useValue: mockGenerator },
        { provide: ReportExportService, useValue: mockExport },
        { provide: DataImportService, useValue: mockImport },
        { provide: AuditTrailService, useValue: { log: jest.fn().mockResolvedValue({}) } },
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

  it('GET /reports/audit', () => { return request(app.getHttpServer()).get('/reports/audit').expect(200); });
  it('GET /reports/ncr', () => { return request(app.getHttpServer()).get('/reports/ncr').expect(200); });
  it('GET /reports/capa', () => { return request(app.getHttpServer()).get('/reports/capa').expect(200); });
  it('GET /reports/clause-compliance', () => { return request(app.getHttpServer()).get('/reports/clause-compliance').expect(200); });
  it('GET /reports/department-performance', () => { return request(app.getHttpServer()).get('/reports/department-performance').expect(200); });
  it('GET /reports/auditor-performance', () => { return request(app.getHttpServer()).get('/reports/auditor-performance').expect(200); });
  it('GET /reports/executive-summary', () => { return request(app.getHttpServer()).get('/reports/executive-summary').expect(200); });
  it('POST /reports/export', () => { return request(app.getHttpServer()).post('/reports/export').expect(201); });
});
