import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { PermissionsController } from './permissions.controller';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('PermissionsController (integration)', () => {
  let app: INestApplication;
  const rolesService = { findAllPermissions: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PermissionsController],
      providers: [{ provide: RolesService, useValue: rolesService }],
    }).overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true }).compile();
    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('GET /permissions', () => { rolesService.findAllPermissions.mockResolvedValue([]); return request(app.getHttpServer()).get('/permissions').expect(200); });
});
