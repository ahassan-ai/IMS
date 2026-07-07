import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrainingPlan } from './entities/training-plan.entity';
import { TrainingCourse } from './entities/training-course.entity';
import { TrainingEnrollment } from './entities/training-enrollment.entity';
import { TrainingEvaluation } from './entities/training-evaluation.entity';
import {
  CreateTrainingPlanDto, UpdateTrainingPlanDto,
  CreateTrainingCourseDto, UpdateTrainingCourseDto,
  CreateTrainingEnrollmentDto, UpdateTrainingEnrollmentDto,
  CreateTrainingEvaluationDto,
} from './dto/training.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class TrainingService {
  constructor(
    @InjectRepository(TrainingPlan)
    private planRepository: Repository<TrainingPlan>,
    @InjectRepository(TrainingCourse)
    private courseRepository: Repository<TrainingCourse>,
    @InjectRepository(TrainingEnrollment)
    private enrollmentRepository: Repository<TrainingEnrollment>,
    @InjectRepository(TrainingEvaluation)
    private evaluationRepository: Repository<TrainingEvaluation>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generatePlanNumber(): Promise<string> {
    const last = await this.planRepository.createQueryBuilder('p').select('p.planNumber').orderBy('p.planNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.planNumber.split('-')[1], 10) + 1 : 1;
    return `TRP-${String(nextSeq).padStart(5, '0')}`;
  }

  private async generateCourseNumber(): Promise<string> {
    const last = await this.courseRepository.createQueryBuilder('c').select('c.courseNumber').orderBy('c.courseNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.courseNumber.split('-')[1], 10) + 1 : 1;
    return `TRC-${String(nextSeq).padStart(5, '0')}`;
  }

  async createPlan(dto: CreateTrainingPlanDto, userId?: string): Promise<TrainingPlan> {
    const plan = this.planRepository.create({ ...dto, planNumber: await this.generatePlanNumber() });
    const saved = await this.planRepository.save(plan);

    await this.auditTrailService.log({
      entityType: 'training_plan',
      entityId: saved.id,
      action: 'training_plan.created',
      metadata: { title: saved.title, planNumber: saved.planNumber },
      userId,
    });

    return saved;
  }

  async findAllPlans(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.planRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOnePlan(id: string): Promise<TrainingPlan> {
    const plan = await this.planRepository.findOne({ where: { id }, relations: {
    department: true,
    courses: {
                                            enrollments: true
    }
} });
    if (!plan) throw new NotFoundException(`Training plan ${id} not found`);
    return plan;
  }

  async updatePlan(id: string, dto: UpdateTrainingPlanDto, userId?: string): Promise<TrainingPlan> {
    const plan = await this.findOnePlan(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (plan as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(plan, dto);
    const saved = await this.planRepository.save(plan);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'training_plan',
        entityId: id,
        action: 'training_plan.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicatePlan(id: string, name?: string, userId?: string): Promise<TrainingPlan> {
    const duplicated = await duplicateEntity(this.planRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.planNumber;
      clone.status = 'draft';
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'training_plan',
      entityId: duplicated.id,
      action: 'training_plan.duplicated',
      metadata: { title: duplicated.title, sourcePlanId: id },
      userId,
    });

    return duplicated;
  }

  async removePlan(id: string, userId?: string): Promise<void> {
    const plan = await this.findOnePlan(id);
    await this.planRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'training_plan',
      entityId: id,
      action: 'training_plan.deleted',
      metadata: { title: plan.title },
      userId,
    });
  }

  async createCourse(dto: CreateTrainingCourseDto, userId?: string): Promise<TrainingCourse> {
    const course = this.courseRepository.create({ ...dto, courseNumber: await this.generateCourseNumber() });
    const saved = await this.courseRepository.save(course);

    await this.auditTrailService.log({
      entityType: 'training_course',
      entityId: saved.id,
      action: 'training_course.created',
      metadata: { title: saved.title, courseNumber: saved.courseNumber },
      userId,
    });

    return saved;
  }

  async findCoursesByPlan(planId: string): Promise<TrainingCourse[]> {
    return this.courseRepository.find({ where: { planId }, order: { startDate: 'ASC' }, relations: {
    enrollments: true
} });
  }

  async updateCourse(id: string, dto: UpdateTrainingCourseDto, userId?: string): Promise<TrainingCourse> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (course as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(course, dto);
    const saved = await this.courseRepository.save(course);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'training_course',
        entityId: id,
        action: 'training_course.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async removeCourse(id: string, userId?: string): Promise<void> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) throw new NotFoundException(`Course ${id} not found`);
    await this.courseRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'training_course',
      entityId: id,
      action: 'training_course.deleted',
      metadata: { title: course.title },
      userId,
    });
  }

  async enroll(dto: CreateTrainingEnrollmentDto, userId?: string): Promise<TrainingEnrollment> {
    const saved = await this.enrollmentRepository.save(this.enrollmentRepository.create(dto));

    await this.auditTrailService.log({
      entityType: 'training_enrollment',
      entityId: saved.id,
      action: 'training_enrollment.created',
      metadata: { courseId: dto.courseId },
      userId,
    });

    return saved;
  }

  async updateEnrollment(id: string, dto: UpdateTrainingEnrollmentDto, userId?: string): Promise<TrainingEnrollment> {
    const enrollment = await this.enrollmentRepository.findOne({ where: { id }, relations: {
    evaluations: true
} });
    if (!enrollment) throw new NotFoundException(`Enrollment ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (enrollment as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(enrollment, dto);
    const saved = await this.enrollmentRepository.save(enrollment);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'training_enrollment',
        entityId: id,
        action: 'training_enrollment.updated',
        changes,
        metadata: { courseId: saved.courseId },
        userId,
      });
    }

    return saved;
  }

  async findEnrollmentsByCourse(courseId: string): Promise<TrainingEnrollment[]> {
    return this.enrollmentRepository.find({ where: { courseId }, order: { enrollmentDate: 'DESC' }, relations: {
    user: true,
    evaluations: true
} });
  }

  async addEvaluation(dto: CreateTrainingEvaluationDto, userId?: string): Promise<TrainingEvaluation> {
    const saved = await this.evaluationRepository.save(this.evaluationRepository.create(dto));

    await this.auditTrailService.log({
      entityType: 'training_evaluation',
      entityId: saved.id,
      action: 'training_evaluation.created',
      metadata: { enrollmentId: dto.enrollmentId },
      userId,
    });

    return saved;
  }
}
