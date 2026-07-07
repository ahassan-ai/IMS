import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('OrganizationsController (integration)', () => {
  let app: INestApplication;
  const organizationsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByCode: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getActive: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [OrganizationsController],
      providers: [{ provide: OrganizationsService, useValue: organizationsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /organizations', () => {
    it('should create an organization', () => {
      const dto = { name: 'My Company', code: 'MC001' };
      organizationsService.create.mockResolvedValue({ id: 'org-1', ...dto });

      return request(app.getHttpServer())
        .post('/organizations')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('My Company');
        });
    });
  });

  describe('GET /organizations', () => {
    it('should return all organizations', () => {
      const orgs = [{ id: 'org-1', name: 'My Company', code: 'MC001' }];
      organizationsService.findAll.mockResolvedValue(orgs);

      return request(app.getHttpServer())
        .get('/organizations')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(orgs);
          expect(res.body.meta.total).toBe(1);
        });
    });
  });

  describe('GET /organizations/active', () => {
    it('should return active organizations', () => {
      const orgs = [{ id: 'org-1', name: 'My Company', code: 'MC001', isActive: true }];
      organizationsService.getActive.mockResolvedValue(orgs);

      return request(app.getHttpServer())
        .get('/organizations/active')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(orgs);
        });
    });
  });

  describe('GET /organizations/:id', () => {
    it('should return an organization by id', () => {
      organizationsService.findOne.mockResolvedValue({ id: 'org-1', name: 'My Company' });

      return request(app.getHttpServer())
        .get('/organizations/org-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('My Company');
        });
    });
  });

  describe('GET /organizations/code/:code', () => {
    it('should return an organization by code', () => {
      organizationsService.findByCode.mockResolvedValue({ id: 'org-1', code: 'MC001', name: 'My Company' });

      return request(app.getHttpServer())
        .get('/organizations/code/MC001')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.code).toBe('MC001');
        });
    });
  });

  describe('PATCH /organizations/:id', () => {
    it('should update an organization', () => {
      organizationsService.update.mockResolvedValue({ id: 'org-1', name: 'Updated Company' });

      return request(app.getHttpServer())
        .patch('/organizations/org-1')
        .send({ name: 'Updated Company' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Updated Company');
        });
    });
  });

  describe('DELETE /organizations/:id', () => {
    it('should delete an organization', () => {
      organizationsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/organizations/org-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
