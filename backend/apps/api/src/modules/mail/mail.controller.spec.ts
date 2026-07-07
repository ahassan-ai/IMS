import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { MailController } from './mail.controller';
import { MailService } from './mail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('MailController (integration)', () => {
  let app: INestApplication;
  const mailService = { getConfig: jest.fn(), configure: jest.fn(), sendMail: jest.fn() };

  beforeAll(async () => {
    mailService.getConfig.mockResolvedValue({ host: 'smtp.example.com' });
    mailService.configure.mockResolvedValue({ configured: true });
    mailService.sendMail.mockResolvedValue(undefined);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MailController],
      providers: [{ provide: MailService, useValue: mailService }],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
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

  it('GET /mail/config', () => { return request(app.getHttpServer()).get('/mail/config').expect(200); });
  it('POST /mail/configure', () => { return request(app.getHttpServer()).post('/mail/configure').expect(201); });
  it('POST /mail/test', () => { return request(app.getHttpServer()).post('/mail/test').send({ to: 'test@test.com' }).expect(201); });
  it('POST /mail/send', () => { return request(app.getHttpServer()).post('/mail/send').send({ to: 'test@test.com', subject: 'Hi', message: '<p>Hello</p>' }).expect(201); });
});
