import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { TrainingService } from './training.service';
import { TrainingPlan } from './entities/training-plan.entity';
import { TrainingCourse } from './entities/training-course.entity';
import { TrainingEnrollment } from './entities/training-enrollment.entity';
import { TrainingEvaluation } from './entities/training-evaluation.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('TrainingService', () => {
  let service: TrainingService;
  let planRepository: jest.Mocked<Repository<TrainingPlan>>;
  let courseRepository: jest.Mocked<Repository<TrainingCourse>>;
  let enrollmentRepository: jest.Mocked<Repository<TrainingEnrollment>>;
  let evaluationRepository: jest.Mocked<Repository<TrainingEvaluation>>;
  const auditTrailService = { log: jest.fn() };

  const mockPlan = {
    id: 'plan-1',
    planNumber: 'TRP-00001',
    title: 'Annual Training',
    year: 2026,
    status: 'draft',
    department: null,
    courses: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as TrainingPlan;

  const mockCourse = {
    id: 'course-1',
    courseNumber: 'TRC-00001',
    title: 'ISO 9001 Training',
    planId: 'plan-1',
    status: 'planned',
    enrollments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as TrainingCourse;

  const mockEnrollment = {
    id: 'enr-1',
    courseId: 'course-1',
    userId: 'user-1',
    enrollmentDate: new Date('2026-06-01'),
    status: 'enrolled',
    evaluations: [],
    createdAt: new Date(),
  } as unknown as TrainingEnrollment;

  const mockEvaluation = {
    id: 'eval-1',
    enrollmentId: 'enr-1',
    evaluationDate: new Date('2026-06-15'),
    effectivenessLevel: 4,
    feedback: 'Good',
    createdAt: new Date(),
  } as unknown as TrainingEvaluation;

  let planQbGetRawOne: jest.Mock;
  let courseQbGetRawOne: jest.Mock;

  beforeEach(async () => {
    planQbGetRawOne = jest.fn().mockResolvedValue({ planNumber: 'TRP-00005' });
    courseQbGetRawOne = jest.fn().mockResolvedValue({ courseNumber: 'TRC-00005' });

    planRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as TrainingPlan),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      remove: jest.fn().mockResolvedValue(undefined),
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawOne: planQbGetRawOne,
      } as any),
    } as unknown as jest.Mocked<Repository<TrainingPlan>>;

    courseRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as TrainingCourse),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      remove: jest.fn().mockResolvedValue(undefined),
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawOne: courseQbGetRawOne,
      } as any),
    } as unknown as jest.Mocked<Repository<TrainingCourse>>;

    enrollmentRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as TrainingEnrollment),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    } as unknown as jest.Mocked<Repository<TrainingEnrollment>>;

    evaluationRepository = {
      find: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as TrainingEvaluation),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    } as unknown as jest.Mocked<Repository<TrainingEvaluation>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrainingService,
        { provide: getRepositoryToken(TrainingPlan), useValue: planRepository },
        { provide: getRepositoryToken(TrainingCourse), useValue: courseRepository },
        { provide: getRepositoryToken(TrainingEnrollment), useValue: enrollmentRepository },
        { provide: getRepositoryToken(TrainingEvaluation), useValue: evaluationRepository },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).compile();

    service = module.get<TrainingService>(TrainingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPlan', () => {
    it('should create a plan with generated number', async () => {
      const dto = { title: 'New Plan', year: 2026 };
      planRepository.save.mockResolvedValue({ ...mockPlan, title: 'New Plan', planNumber: 'TRP-00006' } as TrainingPlan);

      const result = await service.createPlan(dto as any);

      expect(result.planNumber).toBe('TRP-00006');
      expect(planRepository.create).toHaveBeenCalled();
      expect(planRepository.save).toHaveBeenCalled();
    });

    it('should generate TRP-00001 when no plans exist', async () => {
      planQbGetRawOne.mockResolvedValue(null);
      planRepository.save.mockResolvedValue({ ...mockPlan, planNumber: 'TRP-00001' } as TrainingPlan);

      const result = await service.createPlan({ title: 'First Plan', year: 2026 } as any);

      expect(result.planNumber).toBe('TRP-00001');
    });
  });

  describe('findAllPlans', () => {
    it('should return paginated plans', async () => {
      const plans = [mockPlan];
      planRepository.findAndCount.mockResolvedValue([plans, 1]);

      const result = await service.findAllPlans({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findOnePlan', () => {
    it('should return a plan by id', async () => {
      planRepository.findOne.mockResolvedValue(mockPlan);

      const result = await service.findOnePlan('plan-1');

      expect(result.id).toBe('plan-1');
      expect(planRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'plan-1' },
        relations: { department: true, courses: { enrollments: true } },
      });
    });

    it('should throw NotFoundException for missing plan', async () => {
      planRepository.findOne.mockResolvedValue(null);

      await expect(service.findOnePlan('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updatePlan', () => {
    it('should update a plan', async () => {
      planRepository.findOne.mockResolvedValue(mockPlan);
      planRepository.save.mockResolvedValue({ ...mockPlan, title: 'Updated' } as TrainingPlan);

      const result = await service.updatePlan('plan-1', { title: 'Updated' } as any);

      expect(result.title).toBe('Updated');
    });
  });

  describe('duplicatePlan', () => {
    it('should duplicate a plan', async () => {
      planRepository.findOne.mockResolvedValue(mockPlan);
      planRepository.create.mockReturnValue({ title: 'Annual Training (Copy)', status: 'draft' } as TrainingPlan);
      planRepository.save.mockResolvedValue({ ...mockPlan, id: 'plan-2', title: 'Annual Training (Copy)', status: 'draft' } as TrainingPlan);

      const result = await service.duplicatePlan('plan-1', 'Annual Training (Copy)');

      expect(result).toBeDefined();
    });
  });

  describe('removePlan', () => {
    it('should soft-delete a plan', async () => {
      planRepository.findOne.mockResolvedValue(mockPlan);

      await service.removePlan('plan-1');

      expect(planRepository.update).toHaveBeenCalledWith('plan-1', { deletedAt: expect.any(Date), deletedBy: undefined });
    });
  });

  describe('createCourse', () => {
    it('should create a course with generated number', async () => {
      const dto = { title: 'New Course', planId: 'plan-1' };
      courseRepository.save.mockResolvedValue({ ...mockCourse, title: 'New Course', courseNumber: 'TRC-00006' } as TrainingCourse);

      const result = await service.createCourse(dto as any);

      expect(result.courseNumber).toBe('TRC-00006');
      expect(courseRepository.create).toHaveBeenCalled();
    });

    it('should generate TRC-00001 when no courses exist', async () => {
      courseQbGetRawOne.mockResolvedValue(null);
      courseRepository.save.mockResolvedValue({ ...mockCourse, courseNumber: 'TRC-00001' } as TrainingCourse);

      const result = await service.createCourse({ title: 'First Course' } as any);

      expect(result.courseNumber).toBe('TRC-00001');
    });
  });

  describe('findCoursesByPlan', () => {
    it('should return courses by plan id', async () => {
      const courses = [mockCourse];
      courseRepository.find.mockResolvedValue(courses);

      const result = await service.findCoursesByPlan('plan-1');

      expect(result).toHaveLength(1);
      expect(courseRepository.find).toHaveBeenCalledWith({
        where: { planId: 'plan-1' },
        order: { startDate: 'ASC' },
        relations: { enrollments: true },
      });
    });
  });

  describe('updateCourse', () => {
    it('should update a course', async () => {
      courseRepository.findOne.mockResolvedValue(mockCourse);
      courseRepository.save.mockResolvedValue({ ...mockCourse, title: 'Updated Course' } as TrainingCourse);

      const result = await service.updateCourse('course-1', { title: 'Updated Course' } as any);

      expect(result.title).toBe('Updated Course');
    });

    it('should throw NotFoundException for missing course', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.updateCourse('missing', {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeCourse', () => {
    it('should soft-delete a course', async () => {
      courseRepository.findOne.mockResolvedValue(mockCourse);

      await service.removeCourse('course-1');

      expect(courseRepository.update).toHaveBeenCalledWith('course-1', { deletedAt: expect.any(Date), deletedBy: undefined });
    });

    it('should throw NotFoundException for missing course', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.removeCourse('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('enroll', () => {
    it('should create an enrollment', async () => {
      const dto = { courseId: 'course-1', userId: 'user-1', enrollmentDate: '2026-06-01' };
      enrollmentRepository.save.mockResolvedValue({ id: 'enr-1', ...dto, enrollmentDate: new Date(dto.enrollmentDate) } as unknown as TrainingEnrollment);

      const result = await service.enroll(dto as any);

      expect(result).toBeDefined();
      expect(enrollmentRepository.create).toHaveBeenCalledWith(dto);
      expect(enrollmentRepository.save).toHaveBeenCalled();
    });
  });

  describe('updateEnrollment', () => {
    it('should update an enrollment', async () => {
      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);
      enrollmentRepository.save.mockResolvedValue({ ...mockEnrollment, status: 'completed' } as TrainingEnrollment);

      const result = await service.updateEnrollment('enr-1', { status: 'completed' } as any);

      expect(result.status).toBe('completed');
    });

    it('should throw NotFoundException for missing enrollment', async () => {
      enrollmentRepository.findOne.mockResolvedValue(null);

      await expect(service.updateEnrollment('missing', {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findEnrollmentsByCourse', () => {
    it('should return enrollments by course id', async () => {
      const enrollments = [mockEnrollment];
      enrollmentRepository.find.mockResolvedValue(enrollments);

      const result = await service.findEnrollmentsByCourse('course-1');

      expect(result).toHaveLength(1);
      expect(enrollmentRepository.find).toHaveBeenCalledWith({
        where: { courseId: 'course-1' },
        order: { enrollmentDate: 'DESC' },
        relations: { user: true, evaluations: true },
      });
    });
  });

  describe('addEvaluation', () => {
    it('should create an evaluation', async () => {
      const dto = { enrollmentId: 'enr-1', evaluationDate: '2026-06-15', effectivenessLevel: 4 };
      evaluationRepository.save.mockResolvedValue({ id: 'eval-1', ...dto, evaluationDate: new Date(dto.evaluationDate) } as unknown as TrainingEvaluation);

      const result = await service.addEvaluation(dto as any);

      expect(result).toBeDefined();
      expect(evaluationRepository.create).toHaveBeenCalledWith(dto);
      expect(evaluationRepository.save).toHaveBeenCalled();
    });
  });
});
