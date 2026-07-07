import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerSatisfactionSurvey } from './entities/customer-satisfaction-survey.entity';
import { CustomerSatisfactionResponse } from './entities/customer-satisfaction-response.entity';
import { SatisfactionGapAnalysis } from './entities/satisfaction-gap-analysis.entity';
import { CreateSurveyDto, UpdateSurveyDto, CreateSurveyResponseDto, CreateGapAnalysisDto } from './dto/customer-satisfaction.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class CustomerSatisfactionService {
  constructor(
    @InjectRepository(CustomerSatisfactionSurvey)
    private surveyRepository: Repository<CustomerSatisfactionSurvey>,
    @InjectRepository(CustomerSatisfactionResponse)
    private responseRepository: Repository<CustomerSatisfactionResponse>,
    @InjectRepository(SatisfactionGapAnalysis)
    private gapRepository: Repository<SatisfactionGapAnalysis>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateSurveyNumber(): Promise<string> {
    const last = await this.surveyRepository.createQueryBuilder('s').select('s.surveyNumber').orderBy('s.surveyNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.surveyNumber.split('-')[1], 10) + 1 : 1;
    return `CSRV-${String(nextSeq).padStart(5, '0')}`;
  }

  async createSurvey(dto: CreateSurveyDto, userId?: string): Promise<CustomerSatisfactionSurvey> {
    const survey = this.surveyRepository.create({ ...dto, surveyNumber: await this.generateSurveyNumber() });
    const saved = await this.surveyRepository.save(survey);

    await this.auditTrailService.log({
      entityType: 'customer_satisfaction_survey',
      entityId: saved.id,
      action: 'customer_satisfaction_survey.created',
      metadata: { title: saved.title, surveyNumber: saved.surveyNumber },
      userId,
    });

    return saved;
  }

  async findAllSurveys(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.surveyRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneSurvey(id: string): Promise<CustomerSatisfactionSurvey> {
    const survey = await this.surveyRepository.findOne({ where: { id }, relations: {
    department: true,
    responses: true,
    gapAnalyses: true
} });
    if (!survey) throw new NotFoundException(`Survey ${id} not found`);
    return survey;
  }

  async updateSurvey(id: string, dto: UpdateSurveyDto, userId?: string): Promise<CustomerSatisfactionSurvey> {
    const survey = await this.findOneSurvey(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (survey as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(survey, dto);
    const saved = await this.surveyRepository.save(survey);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'customer_satisfaction_survey',
        entityId: id,
        action: 'customer_satisfaction_survey.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicateSurvey(id: string, name?: string, userId?: string): Promise<CustomerSatisfactionSurvey> {
    const duplicated = await duplicateEntity(this.surveyRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.surveyNumber;
      clone.status = 'draft';
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'customer_satisfaction_survey',
      entityId: duplicated.id,
      action: 'customer_satisfaction_survey.duplicated',
      metadata: { title: duplicated.title, sourceSurveyId: id },
      userId,
    });

    return duplicated;
  }

  async removeSurvey(id: string, userId?: string): Promise<void> {
    const survey = await this.surveyRepository.findOne({ where: { id } });
    if (!survey) throw new NotFoundException(`Survey ${id} not found`);
    await this.surveyRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'customer_satisfaction_survey',
      entityId: id,
      action: 'customer_satisfaction_survey.deleted',
      metadata: { title: survey.title },
      userId,
    });
  }

  async addResponse(dto: CreateSurveyResponseDto, userId?: string): Promise<CustomerSatisfactionResponse> {
    const saved = await this.responseRepository.save(this.responseRepository.create(dto));

    await this.auditTrailService.log({
      entityType: 'customer_satisfaction_response',
      entityId: saved.id,
      action: 'customer_satisfaction_response.created',
      metadata: { surveyId: dto.surveyId },
      userId,
    });

    return saved;
  }

  async findResponses(surveyId: string): Promise<CustomerSatisfactionResponse[]> {
    return this.responseRepository.find({ where: { surveyId }, order: { createdAt: 'DESC' } });
  }

  async createGapAnalysis(dto: CreateGapAnalysisDto, userId?: string): Promise<SatisfactionGapAnalysis> {
    const analysis = new SatisfactionGapAnalysis();
    Object.assign(analysis, dto);
    analysis.gap = dto.targetScore ? dto.targetScore - (dto.overallScore || 0) : undefined;
    const saved = await this.gapRepository.save(analysis);

    await this.auditTrailService.log({
      entityType: 'satisfaction_gap_analysis',
      entityId: saved.id,
      action: 'satisfaction_gap_analysis.created',
      metadata: { surveyId: dto.surveyId },
      userId,
    });

    return saved;
  }

  async findGapAnalyses(surveyId: string): Promise<SatisfactionGapAnalysis[]> {
    return this.gapRepository.find({ where: { surveyId }, order: { createdAt: 'DESC' }, relations: {
    analyzedBy: true
} });
  }
}
