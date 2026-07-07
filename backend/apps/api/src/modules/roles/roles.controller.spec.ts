import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('RolesController (integration)', () => {
  let app: INestApplication;
  const rolesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [RolesController],
      providers: [{ provide: RolesService, useValue: rolesService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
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

  describe('GET /roles', () => {
    it('should return all roles in envelope', () => {
      const roles = [{ id: '1', name: 'Admin', slug: 'admin' }];
      rolesService.findAll.mockResolvedValue(roles);

      return request(app.getHttpServer())
        .get('/roles')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(roles);
          expect(res.body.meta.total).toBe(1);
        });
    });
  });

  describe('GET /roles/:id', () => {
    it('should return a role in envelope', () => {
      const role = { id: '1', name: 'Admin', slug: 'admin' };
      rolesService.findOne.mockResolvedValue(role);

      return request(app.getHttpServer())
        .get('/roles/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Admin');
        });
    });
  });

  describe('POST /roles', () => {
    it('should create a role and return in envelope', () => {
      const dto = { name: 'Viewer', slug: 'viewer' };
      rolesService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/roles')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Viewer');
        });
    });
  });

  describe('PATCH /roles/:id', () => {
    it('should update a role', () => {
      rolesService.update.mockResolvedValue({ id: '1', name: 'Updated' });

      return request(app.getHttpServer())
        .patch('/roles/1')
        .send({ name: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('DELETE /roles/:id', () => {
    it('should delete a role', () => {
      rolesService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/roles/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
