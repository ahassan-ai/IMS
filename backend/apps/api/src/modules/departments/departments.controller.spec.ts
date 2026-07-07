import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { DepartmentsController } from './departments.controller';
import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('DepartmentsController (integration)', () => {
  let app: INestApplication;
  const departmentsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getTree: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DepartmentsController],
      providers: [{ provide: DepartmentsService, useValue: departmentsService }],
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

  describe('GET /departments', () => {
    it('should return all departments in envelope', () => {
      const departments = [{ id: '1', name: 'IT' }];
      departmentsService.findAll.mockResolvedValue(departments);

      return request(app.getHttpServer())
        .get('/departments')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.message).toBe('OK');
          expect(res.body.data).toEqual(departments);
          expect(res.body.meta.total).toBe(1);
          expect(res.body.meta.requestId).toBeDefined();
        });
    });
  });

  describe('GET /departments/tree', () => {
    it('should return department tree in envelope', () => {
      const tree = [{ id: '1', name: 'IT', children: [] }];
      departmentsService.getTree.mockResolvedValue(tree);

      return request(app.getHttpServer())
        .get('/departments/tree')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(tree);
        });
    });
  });

  describe('GET /departments/:id', () => {
    it('should return a department in envelope', () => {
      const dept = { id: '1', name: 'IT' };
      departmentsService.findOne.mockResolvedValue(dept);

      return request(app.getHttpServer())
        .get('/departments/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('IT');
        });
    });
  });

  describe('POST /departments', () => {
    it('should create a department and return in envelope', () => {
      const dto = { name: 'HR', code: 'HR' };
      departmentsService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/departments')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('HR');
        });
    });
  });

  describe('PATCH /departments/:id', () => {
    it('should update a department', () => {
      departmentsService.update.mockResolvedValue({ id: '1', name: 'Updated' });

      return request(app.getHttpServer())
        .patch('/departments/1')
        .send({ name: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Updated');
        });
    });
  });

  describe('DELETE /departments/:id', () => {
    it('should delete a department', () => {
      departmentsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/departments/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
