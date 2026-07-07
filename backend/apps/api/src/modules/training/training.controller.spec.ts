import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { TrainingController } from './training.controller';
import { TrainingService } from './training.service';
import { AuditTrailService } from '../audit-trail/audit-trail.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ResponseEnvelopeInterceptor } from '../../common/interceptors/response-envelope.interceptor';
import { CorrelationIdMiddleware } from '../../common/middleware/correlation-id.middleware';

describe('TrainingController (integration)', () => {
  let app: INestApplication;
  const auditTrailService = { log: jest.fn() };

  const trainingService = {
    createPlan: jest.fn(),
    findAllPlans: jest.fn(),
    findOnePlan: jest.fn(),
    updatePlan: jest.fn(),
    duplicatePlan: jest.fn(),
    removePlan: jest.fn(),
    createCourse: jest.fn(),
    findCoursesByPlan: jest.fn(),
    updateCourse: jest.fn(),
    removeCourse: jest.fn(),
    enroll: jest.fn(),
    updateEnrollment: jest.fn(),
    findEnrollmentsByCourse: jest.fn(),
    addEvaluation: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [TrainingController],
      providers: [
        { provide: TrainingService, useValue: trainingService },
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

  describe('POST /training/plans', () => {
    it('should create a training plan', () => {
      const dto = { title: 'Annual Training', year: 2026 };
      trainingService.createPlan.mockResolvedValue({ id: 'plan-1', ...dto, planNumber: 'TRP-00001' });

      return request(app.getHttpServer())
        .post('/training/plans')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.planNumber).toBe('TRP-00001');
        });
    });
  });

  describe('GET /training/plans', () => {
    it('should return paginated plans', () => {
      const plans = [{ id: 'plan-1', title: 'Annual Training' }];
      const paginated = { data: plans, meta: { total: 1, page: 1, limit: 10, totalPages: 1 } };
      trainingService.findAllPlans.mockResolvedValue(paginated);

      return request(app.getHttpServer())
        .get('/training/plans')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(plans);
        });
    });
  });

  describe('GET /training/plans/:id', () => {
    it('should return a plan', () => {
      trainingService.findOnePlan.mockResolvedValue({ id: 'plan-1', title: 'Annual Training' });

      return request(app.getHttpServer())
        .get('/training/plans/plan-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('Annual Training');
        });
    });
  });

  describe('PUT /training/plans/:id', () => {
    it('should update a plan', () => {
      trainingService.updatePlan.mockResolvedValue({ id: 'plan-1', title: 'Updated Plan' });

      return request(app.getHttpServer())
        .put('/training/plans/plan-1')
        .send({ title: 'Updated Plan' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('Updated Plan');
        });
    });
  });

  describe('POST /training/plans/:id/duplicate', () => {
    it('should duplicate a plan', () => {
      trainingService.duplicatePlan.mockResolvedValue({ id: 'plan-2', title: 'Annual Training (Copy)' });

      return request(app.getHttpServer())
        .post('/training/plans/plan-1/duplicate')
        .send({ name: 'Annual Training (Copy)' })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('Annual Training (Copy)');
        });
    });
  });

  describe('DELETE /training/plans/:id', () => {
    it('should delete a plan', () => {
      trainingService.removePlan.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/training/plans/plan-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('POST /training/courses', () => {
    it('should create a course', () => {
      const dto = { title: 'ISO 9001 Training', planId: 'plan-1' };
      trainingService.createCourse.mockResolvedValue({ id: 'course-1', ...dto, courseNumber: 'TRC-00001' });

      return request(app.getHttpServer())
        .post('/training/courses')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.courseNumber).toBe('TRC-00001');
        });
    });
  });

  describe('GET /training/plans/:id/courses', () => {
    it('should return courses by plan', () => {
      const courses = [{ id: 'course-1', title: 'ISO 9001 Training' }];
      trainingService.findCoursesByPlan.mockResolvedValue(courses);

      return request(app.getHttpServer())
        .get('/training/plans/plan-1/courses')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(courses);
        });
    });
  });

  describe('PUT /training/courses/:id', () => {
    it('should update a course', () => {
      trainingService.updateCourse.mockResolvedValue({ id: 'course-1', title: 'Updated Course' });

      return request(app.getHttpServer())
        .put('/training/courses/course-1')
        .send({ title: 'Updated Course' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.title).toBe('Updated Course');
        });
    });
  });

  describe('DELETE /training/courses/:id', () => {
    it('should delete a course', () => {
      trainingService.removeCourse.mockResolvedValue(undefined);

      return request(app.getHttpServer())
        .delete('/training/courses/course-1')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });

  describe('POST /training/enrollments', () => {
    it('should create an enrollment', () => {
      const dto = { courseId: 'course-1', enrollmentDate: '2026-06-01' };
      trainingService.enroll.mockResolvedValue({ id: 'enr-1', ...dto });

      return request(app.getHttpServer())
        .post('/training/enrollments')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.courseId).toBe('course-1');
        });
    });
  });

  describe('PUT /training/enrollments/:id', () => {
    it('should update an enrollment', () => {
      trainingService.updateEnrollment.mockResolvedValue({ id: 'enr-1', status: 'completed' });

      return request(app.getHttpServer())
        .put('/training/enrollments/enr-1')
        .send({ status: 'completed' })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.status).toBe('completed');
        });
    });
  });

  describe('GET /training/courses/:id/enrollments', () => {
    it('should return enrollments by course', () => {
      const enrollments = [{ id: 'enr-1', courseId: 'course-1' }];
      trainingService.findEnrollmentsByCourse.mockResolvedValue(enrollments);

      return request(app.getHttpServer())
        .get('/training/courses/course-1/enrollments')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toEqual(enrollments);
        });
    });
  });

  describe('POST /training/evaluations', () => {
    it('should add an evaluation', () => {
      const dto = { enrollmentId: 'enr-1', evaluationDate: '2026-06-15', effectivenessLevel: 4 };
      trainingService.addEvaluation.mockResolvedValue({ id: 'eval-1', ...dto });

      return request(app.getHttpServer())
        .post('/training/evaluations')
        .send(dto)
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.effectivenessLevel).toBe(4);
        });
    });
  });
});
