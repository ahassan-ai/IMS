import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { SystemSettingsController } from './system-settings.controller';
import { SystemSettingsService } from './system-settings.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('SystemSettingsController (integration)', () => {
  let app: INestApplication;
  const settingsService = { getTyped: jest.fn(), getSmtpSettings: jest.fn(), update: jest.fn() };
  const auditTrailService = { log: jest.fn() };

  beforeAll(async () => {
    settingsService.getTyped.mockResolvedValue({ appName: 'IMS' });
    settingsService.getSmtpSettings.mockResolvedValue({ host: 'smtp.example.com' });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [SystemSettingsController],
      providers: [
        { provide: SystemSettingsService, useValue: settingsService },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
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

  it('GET /system-settings', () => { return request(app.getHttpServer()).get('/system-settings').expect(200); });
  it('GET /system-settings/smtp', () => { return request(app.getHttpServer()).get('/system-settings/smtp').expect(200); });
  it('PATCH /system-settings', () => { return request(app.getHttpServer()).patch('/system-settings').send({ appName: 'New' }).expect(200); });
  it('PATCH /system-settings/smtp', () => { return request(app.getHttpServer()).patch('/system-settings/smtp').send({ host: 'new.host' }).expect(200); });
});
