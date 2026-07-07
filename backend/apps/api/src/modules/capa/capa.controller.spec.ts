import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { CapaController } from './capa.controller';
import { CapaService } from './capa.service';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

describe('CapaController (integration)', () => {
  let app: INestApplication;
  const capaService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    addAction: jest.fn(),
    getActions: jest.fn(),
    addEffectivenessEvaluation: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CapaController],
      providers: [{ provide: CapaService, useValue: capaService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => {
      req.user = { id: 'test-user' };
      new CorrelationIdMiddleware().use(req, res, next);
    });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CRUD', () => {
    it('POST /capa should create', () => {
      capaService.create.mockResolvedValue({ id: '1', title: 'Test' });
      return request(app.getHttpServer()).post('/capa').send({ title: 'Test', source: 'audit', severity: 'medium' }).expect(201).expect((res) => { expect(res.body.success).toBe(true); });
    });

    it('GET /capa should return list', () => {
      capaService.findAll.mockResolvedValue([{ id: '1' }]);
      return request(app.getHttpServer()).get('/capa').expect(200).expect((res) => { expect(res.body.data).toHaveLength(1); });
    });

    it('GET /capa/:id should return one', () => {
      capaService.findOne.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).get('/capa/1').expect(200).expect((res) => { expect(res.body.data.id).toBe('1'); });
    });

    it('PATCH /capa/:id should update', () => {
      capaService.update.mockResolvedValue({ id: '1' });
      return request(app.getHttpServer()).patch('/capa/1').send({ title: 'Updated' }).expect(200);
    });

    it('DELETE /capa/:id should delete', () => {
      capaService.remove.mockResolvedValue(undefined);
      return request(app.getHttpServer()).delete('/capa/1').expect(200);
    });
  });

  describe('Status & Actions', () => {
    it('PATCH /capa/:id/status should update status', () => {
      capaService.updateStatus.mockResolvedValue({ id: '1', status: 'in_progress' });
      return request(app.getHttpServer()).patch('/capa/1/status').send({ status: 'in_progress' }).expect(200);
    });

    it('POST /capa/:id/actions should add action', () => {
      capaService.addAction.mockResolvedValue({ id: 'a1' });
      return request(app.getHttpServer()).post('/capa/1/actions').send({ description: 'Root cause analysis', assignedTo: 'user-1', dueDate: '2025-03-01' }).expect(201);
    });

    it('GET /capa/:id/actions should list actions', () => {
      capaService.getActions.mockResolvedValue([{ id: 'a1' }]);
      return request(app.getHttpServer()).get('/capa/1/actions').expect(200);
    });

    it('POST /capa/:id/effectiveness should add evaluation', () => {
      capaService.addEffectivenessEvaluation.mockResolvedValue({ id: 'e1' });
      return request(app.getHttpServer()).post('/capa/1/effectiveness').send({ rating: 4, comments: 'Effective' }).expect(201);
    });
  });
});
