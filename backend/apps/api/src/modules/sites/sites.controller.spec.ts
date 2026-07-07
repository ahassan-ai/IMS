import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { SitesController } from './sites.controller';
import { SitesService } from './sites.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('SitesController (integration)', () => {
  let app: INestApplication;
  const sitesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [SitesController],
      providers: [{ provide: SitesService, useValue: sitesService }],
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

  describe('GET /sites', () => {
    it('should return all sites in envelope', () => {
      const sites = [{ id: '1', name: 'Main HQ', code: 'HQ' }];
      sitesService.findAll.mockResolvedValue(sites);

      return request(app.getHttpServer())
        .get('/sites')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(sites);
          expect(res.body.meta.total).toBe(1);
        });
    });
  });

  describe('GET /sites/:id', () => {
    it('should return a site in envelope', () => {
      const site = { id: '1', name: 'Main HQ', code: 'HQ' };
      sitesService.findOne.mockResolvedValue(site);

      return request(app.getHttpServer())
        .get('/sites/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Main HQ');
        });
    });
  });

  describe('POST /sites', () => {
    it('should create a site and return in envelope', () => {
      const dto = { name: 'Branch 1', code: 'BR1' };
      sitesService.create.mockResolvedValue({ id: '2', ...dto });

      return request(app.getHttpServer())
        .post('/sites')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Branch 1');
        });
    });
  });

  describe('PATCH /sites/:id', () => {
    it('should update a site', () => {
      sitesService.update.mockResolvedValue({ id: '1', name: 'Updated' });

      return request(app.getHttpServer())
        .patch('/sites/1')
        .send({ name: 'Updated' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('DELETE /sites/:id', () => {
    it('should delete a site', () => {
      sitesService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/sites/1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
