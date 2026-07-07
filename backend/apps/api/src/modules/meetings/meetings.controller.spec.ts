import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { MeetingsController } from './meetings.controller';
import { MeetingsService } from './meetings.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('MeetingsController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };

  const meetingsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    duplicate: jest.fn(),
    remove: jest.fn(),
    addMinute: jest.fn(),
    findMinutes: jest.fn(),
    updateMinute: jest.fn(),
    removeMinute: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MeetingsController],
      providers: [
        { provide: MeetingsService, useValue: meetingsService },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use((req: any, res: any, next: any) => { req.user = { id: 'test-user' }; new CorrelationIdMiddleware().use(req, res, next); });
    app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /meetings', () => {
    it('should create a meeting', () => {
      const dto = { title: 'QHSE Review', date: '2026-06-15' };
      meetingsService.create.mockResolvedValue({ id: 'mtg-1', ...dto, meetingNumber: 'MTG-00001' });

      return request(app.getHttpServer())
        .post('/meetings')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.meetingNumber).toBe('MTG-00001');
        });
    });
  });

  describe('GET /meetings', () => {
    it('should return paginated meetings', () => {
      const meetings = [{ id: 'mtg-1', title: 'QHSE Review' }];
      const paginated = { data: meetings, meta: { total: 1, page: 1, limit: 10, totalPages: 1 } };
      meetingsService.findAll.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/meetings')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(meetings);
        });
    });
  });

  describe('GET /meetings/:id', () => {
    it('should return a meeting', () => {
      meetingsService.findOne.mockResolvedValue({ id: 'mtg-1', title: 'QHSE Review' });

      return request(app.getHttpServer())
        .get('/meetings/mtg-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('QHSE Review');
        });
    });
  });

  describe('PUT /meetings/:id', () => {
    it('should update a meeting', () => {
      meetingsService.update.mockResolvedValue({ id: 'mtg-1', title: 'Updated Meeting' });

      return request(app.getHttpServer())
        .put('/meetings/mtg-1')
        .send({ title: 'Updated Meeting' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('Updated Meeting');
        });
    });
  });

  describe('POST /meetings/:id/duplicate', () => {
    it('should duplicate a meeting', () => {
      meetingsService.duplicate.mockResolvedValue({ id: 'mtg-2', title: 'QHSE Review (Copy)' });

      return request(app.getHttpServer())
        .post('/meetings/mtg-1/duplicate')
        .send({ name: 'QHSE Review (Copy)' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('QHSE Review (Copy)');
        });
    });
  });

  describe('DELETE /meetings/:id', () => {
    it('should delete a meeting', () => {
      meetingsService.remove.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/meetings/mtg-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('POST /meetings/:id/minutes', () => {
    it('should add a minute to a meeting', () => {
      meetingsService.addMinute.mockResolvedValue({ id: 'min-1', meetingId: 'mtg-1', topic: 'Action Item 1' });

      return request(app.getHttpServer())
        .post('/meetings/mtg-1/minutes')
        .send({ topic: 'Action Item 1' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.topic).toBe('Action Item 1');
        });
    });
  });

  describe('GET /meetings/:id/minutes', () => {
    it('should return minutes for a meeting', () => {
      const minutes = [{ id: 'min-1', topic: 'Action Item 1' }];
      meetingsService.findMinutes.mockResolvedValue(minutes);

      return request(app.getHttpServer())
        .get('/meetings/mtg-1/minutes')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(minutes);
        });
    });
  });

  describe('PUT /meetings/minutes/:id', () => {
    it('should update a minute', () => {
      meetingsService.updateMinute.mockResolvedValue({ id: 'min-1', topic: 'Updated Action', status: 'completed' });

      return request(app.getHttpServer())
        .put('/meetings/minutes/min-1')
        .send({ topic: 'Updated Action', status: 'completed' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.status).toBe('completed');
        });
    });
  });

  describe('DELETE /meetings/minutes/:id', () => {
    it('should delete a minute', () => {
      meetingsService.removeMinute.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/meetings/minutes/min-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
