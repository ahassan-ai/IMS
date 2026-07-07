import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { IsoStandardsController } from './iso-standards.controller';
import { IsoStandardsService } from './iso-standards.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('IsoStandardsController (integration)', () => {
  let app: INestApplication;
  const service = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn(), update: jest.fn(), remove: jest.fn(), addClause: jest.fn(), updateClause: jest.fn(), removeClause: jest.fn(), findAllClauses: jest.fn(), findClauseTree: jest.fn(), duplicate: jest.fn(), duplicateClause: jest.fn(), updateStatus: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [IsoStandardsController],
      providers: [{ provide: IsoStandardsService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard).useValue({ canActivate: () => true })
      .compile();
    app = moduleFixture.createNestApplication();
    app.use(new CorrelationIdMiddleware().use.bind(new CorrelationIdMiddleware()));
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => { await app.close(); });
  beforeEach(() => { jest.clearAllMocks(); });

  it('POST /iso-standards', () => { service.create.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).post('/iso-standards').send({ name: 'ISO 9001', version: '2015' }).expect(201); });
  it('GET /iso-standards', () => { service.findAll.mockResolvedValue([]); return request(app.getHttpServer()).get('/iso-standards').expect(200); });
  it('GET /iso-standards/:id', () => { service.findOne.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).get('/iso-standards/1').expect(200); });
  it('PATCH /iso-standards/:id', () => { service.update.mockResolvedValue({ id: '1' }); return request(app.getHttpServer()).patch('/iso-standards/1').send({ name: 'U' }).expect(200); });
  it('POST /iso-standards/:id/duplicate', () => { service.duplicate.mockResolvedValue({ id: '2' }); return request(app.getHttpServer()).post('/iso-standards/1/duplicate').send({}).expect(201); });
  it('PATCH /iso-standards/:id/status', () => { service.updateStatus.mockResolvedValue({ id: '1', status: 'published' }); return request(app.getHttpServer()).patch('/iso-standards/1/status').send({ status: 'published' }).expect(200); });
  it('DELETE /iso-standards/:id', () => { service.remove.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/iso-standards/1').expect(200); });
  it('POST /iso-standards/:standardId/clauses', () => { service.addClause.mockResolvedValue({ id: 'c1' }); return request(app.getHttpServer()).post('/iso-standards/1/clauses').send({ clauseNumber: '4', title: 'Clause 1' }).expect(201); });
  it('PATCH /iso-standards/clauses/:id', () => { service.updateClause.mockResolvedValue({ id: 'c1' }); return request(app.getHttpServer()).patch('/iso-standards/clauses/1').send({ title: 'U' }).expect(200); });
  it('POST /iso-standards/clauses/:id/duplicate', () => { service.duplicateClause.mockResolvedValue({ id: 'c2' }); return request(app.getHttpServer()).post('/iso-standards/clauses/1/duplicate').expect(201); });
  it('DELETE /iso-standards/clauses/:id', () => { service.removeClause.mockResolvedValue(undefined); return request(app.getHttpServer()).delete('/iso-standards/clauses/1').expect(200); });
  it('GET /iso-standards/clauses/all', () => { service.findAllClauses.mockResolvedValue([]); return request(app.getHttpServer()).get('/iso-standards/clauses/all').expect(200); });
  it('GET /iso-standards/:standardId/clause-tree', () => { service.findClauseTree.mockResolvedValue([]); return request(app.getHttpServer()).get('/iso-standards/1/clause-tree').expect(200); });
});
