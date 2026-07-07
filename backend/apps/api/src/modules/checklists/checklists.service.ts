import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ChecklistTemplate } from './entities/checklist-template.entity';
import { ChecklistSection } from './entities/checklist-section.entity';
import { ChecklistQuestion } from './entities/checklist-question.entity';
import { ChecklistResponse } from './entities/checklist-response.entity';
import { ChecklistEvidence } from './entities/checklist-evidence.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { applySearch } from '../../common/utils/filter-builder';
import { CreateChecklistTemplateDto } from './dto/create-checklist-template.dto';
import { UpdateChecklistTemplateDto } from './dto/update-checklist-template.dto';
import { CreateChecklistResponseDto } from './dto/create-checklist-response.dto';
import { AddEvidenceDto } from './dto/add-evidence.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class ChecklistsService {
  constructor(
    @InjectRepository(ChecklistTemplate)
    private templateRepository: Repository<ChecklistTemplate>,
    @InjectRepository(ChecklistSection)
    private sectionRepository: Repository<ChecklistSection>,
    @InjectRepository(ChecklistQuestion)
    private questionRepository: Repository<ChecklistQuestion>,
    @InjectRepository(ChecklistResponse)
    private responseRepository: Repository<ChecklistResponse>,
    @InjectRepository(ChecklistEvidence)
    private evidenceRepository: Repository<ChecklistEvidence>,
    private auditTrailService: AuditTrailService,
  ) {}

  async createTemplate(dto: CreateChecklistTemplateDto, userId?: string): Promise<ChecklistTemplate> {
    const template = this.templateRepository.create({
      name: dto.name,
      description: dto.description || undefined,
      standardId: dto.standardId || undefined,
      departmentId: dto.departmentId || undefined,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.templateRepository.save(template);

    if (dto.sections?.length) {
      for (const sectionDto of dto.sections) {
        const section = this.sectionRepository.create({
          templateId: saved.id,
          title: sectionDto.title,
          description: sectionDto.description,
          sortOrder: sectionDto.sortOrder ?? 0,
        });
        const savedSection = await this.sectionRepository.save(section);

        if (sectionDto.questions?.length) {
          const questions = sectionDto.questions.map(q =>
            this.questionRepository.create({
              sectionId: savedSection.id,
              questionText: q.questionText,
              guidanceText: q.guidanceText,
              responseType: q.responseType ?? 'conformity',
              questionType: q.questionType ?? 'yes_no',
              evidenceRequired: q.evidenceRequired ?? false,
              clauseId: q.clauseId || undefined,
              sortOrder: q.sortOrder ?? 0,
            }),
          );
          await this.questionRepository.save(questions);
        }
      }
    }

    await this.auditTrailService.log({
      entityType: 'checklist_template',
      entityId: saved.id,
      action: 'checklist_template.created',
      metadata: { name: saved.name },
      userId,
    });

    return this.findOneTemplate(saved.id);
  }

  async findAllTemplates(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const, search } = paginationDto || {};
    const qb: SelectQueryBuilder<ChecklistTemplate> = this.templateRepository.createQueryBuilder('template')
      .leftJoinAndSelect('template.standard', 'standard')
      .leftJoinAndSelect('template.department', 'department');

    applySearch(qb, search, ['template.name', 'template.description']);
    if (sortBy) {
      qb.orderBy(`template.${sortBy}`, sortOrder);
    } else {
      qb.orderBy('template.createdAt', 'DESC');
    }
    qb.skip((page - 1) * limit).take(Math.min(limit, 100));

    const [data, total] = await qb.getManyAndCount();
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOneTemplate(id: string): Promise<ChecklistTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: {
    standard: true,
    department: true,
    sections: {
                                            questions: {
                                                                                                                                                                                                                                                                                                                                                                                                                                                            clause: true
                                            }
    }
},
      order: { sections: { sortOrder: 'ASC', questions: { sortOrder: 'ASC' } } },
    });
    if (!template) throw new NotFoundException('Checklist template not found');
    return template;
  }

  async updateTemplate(id: string, dto: UpdateChecklistTemplateDto, userId?: string): Promise<ChecklistTemplate> {
    const template = await this.findOneTemplate(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (template as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(template, dto);
    await this.templateRepository.save(template);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'checklist_template',
        entityId: id,
        action: 'checklist_template.updated',
        changes,
        metadata: { name: template.name },
        userId,
      });
    }

    return this.findOneTemplate(id);
  }

  async removeTemplate(id: string, userId?: string): Promise<void> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) throw new NotFoundException('Checklist template not found');
    await this.templateRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'checklist_template',
      entityId: id,
      action: 'checklist_template.deleted',
      metadata: { name: template.name },
      userId,
    });
  }

  async cloneTemplate(id: string, name: string, userId?: string): Promise<ChecklistTemplate> {
    const original = await this.findOneTemplate(id);
    const clone = this.templateRepository.create({
      name,
      description: original.description,
      standardId: original.standardId,
      departmentId: original.departmentId,
      isActive: true,
    });
    const savedClone = await this.templateRepository.save(clone);

    for (const section of original.sections || []) {
      const newSection = this.sectionRepository.create({
        templateId: savedClone.id,
        title: section.title,
        description: section.description,
        sortOrder: section.sortOrder,
      });
      const savedSection = await this.sectionRepository.save(newSection);

      const questions = (section.questions || []).map(q =>
        this.questionRepository.create({
          sectionId: savedSection.id,
          questionText: q.questionText,
          guidanceText: q.guidanceText,
          responseType: q.responseType,
          evidenceRequired: q.evidenceRequired,
          clauseId: q.clauseId,
          sortOrder: q.sortOrder,
        }),
      );
      if (questions.length) {
        await this.questionRepository.save(questions);
      }
    }

    await this.auditTrailService.log({
      entityType: 'checklist_template',
      entityId: savedClone.id,
      action: 'checklist_template.cloned',
      metadata: { name, sourceTemplateId: id },
      userId,
    });

    return this.findOneTemplate(savedClone.id);
  }

  async addSection(templateId: string, dto: Partial<ChecklistSection>, userId?: string): Promise<ChecklistSection> {
    const template = await this.templateRepository.findOne({ where: { id: templateId } });
    if (!template) throw new NotFoundException('Template not found');
    const section = this.sectionRepository.create({ ...dto, templateId });
    const saved = await this.sectionRepository.save(section);

    await this.auditTrailService.log({
      entityType: 'checklist_template',
      entityId: templateId,
      action: 'checklist_template.section.added',
      changes: { title: saved.title },
      metadata: { templateName: template.name },
      userId,
    });

    return saved;
  }

  async updateSection(sectionId: string, dto: Partial<ChecklistSection>, userId?: string): Promise<ChecklistSection> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (section as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(section, dto);
    const saved = await this.sectionRepository.save(section);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'checklist_section',
        entityId: sectionId,
        action: 'checklist_section.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async removeSection(sectionId: string, userId?: string): Promise<void> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');
    await this.sectionRepository.update(sectionId, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'checklist_section',
      entityId: sectionId,
      action: 'checklist_section.deleted',
      metadata: { title: section.title },
      userId,
    });
  }

  async addQuestion(sectionId: string, dto: Partial<ChecklistQuestion>, userId?: string): Promise<ChecklistQuestion> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');
    const question = this.questionRepository.create({ ...dto, sectionId });
    const saved = await this.questionRepository.save(question);

    await this.auditTrailService.log({
      entityType: 'checklist_question',
      entityId: saved.id,
      action: 'checklist_question.created',
      metadata: { questionText: saved.questionText, sectionId },
      userId,
    });

    return saved;
  }

  async updateQuestion(questionId: string, dto: Partial<ChecklistQuestion>, userId?: string): Promise<ChecklistQuestion> {
    const question = await this.questionRepository.findOne({ where: { id: questionId } });
    if (!question) throw new NotFoundException('Question not found');
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (question as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(question, dto);
    const saved = await this.questionRepository.save(question);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'checklist_question',
        entityId: questionId,
        action: 'checklist_question.updated',
        changes,
        metadata: { questionText: saved.questionText },
        userId,
      });
    }

    return saved;
  }

  async removeQuestion(questionId: string, userId?: string): Promise<void> {
    const question = await this.questionRepository.findOne({ where: { id: questionId } });
    if (!question) throw new NotFoundException('Question not found');
    await this.questionRepository.update(questionId, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'checklist_question',
      entityId: questionId,
      action: 'checklist_question.deleted',
      metadata: { questionText: question.questionText },
      userId,
    });
  }

  async createResponse(dto: CreateChecklistResponseDto, userId?: string): Promise<ChecklistResponse> {
    const existing = await this.responseRepository.findOne({
      where: { auditId: dto.auditId, questionId: dto.questionId },
    });
    if (existing) throw new ConflictException('Response already exists for this question in the audit');
    const response = this.responseRepository.create({
      ...dto,
      auditorId: userId,
      responseDate: new Date(),
    });
    const saved = await this.responseRepository.save(response);

    await this.auditTrailService.log({
      entityType: 'checklist_response',
      entityId: saved.id,
      action: 'checklist_response.created',
      metadata: { auditId: dto.auditId, questionId: dto.questionId, response: saved.response },
      userId,
    });

    return saved;
  }

  async updateResponse(responseId: string, dto: Partial<ChecklistResponse>, userId?: string): Promise<ChecklistResponse> {
    const response = await this.responseRepository.findOne({
      where: { id: responseId },
      relations: {
    evidence: true
},
    });
    if (!response) throw new NotFoundException('Response not found');
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (response as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(response, dto);
    const saved = await this.responseRepository.save(response);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'checklist_response',
        entityId: responseId,
        action: 'checklist_response.updated',
        changes,
        userId,
      });
    }

    return saved;
  }

  async getResponsesByAudit(auditId: string): Promise<ChecklistResponse[]> {
    return this.responseRepository.find({
      where: { auditId },
      relations: {
    question: {
                                            section: true
    },
    auditor: true,
    auditee: true,
    evidence: true
},
      order: { responseDate: 'DESC' },
    });
  }

  async submitBulkResponses(dtos: CreateChecklistResponseDto[], userId?: string): Promise<ChecklistResponse[]> {
    const results: ChecklistResponse[] = [];
    for (const dto of dtos) {
      const existing = await this.responseRepository.findOne({
        where: { auditId: dto.auditId, questionId: dto.questionId },
      });
      if (existing) {
        Object.assign(existing, { response: dto.response, compliance: dto.compliance, notes: dto.notes });
        results.push(await this.responseRepository.save(existing));
      } else {
        const response = this.responseRepository.create({
          ...dto,
          auditorId: userId,
          responseDate: new Date(),
        });
        results.push(await this.responseRepository.save(response));
      }
    }

    if (results.length > 0) {
      await this.auditTrailService.log({
        entityType: 'checklist_response',
        entityId: `bulk_${results.length}`,
        action: 'checklist_response.bulk_submitted',
        metadata: { count: results.length, auditId: dtos[0]?.auditId },
        userId,
      });
    }

    return results;
  }

  async addEvidence(responseId: string, dto: AddEvidenceDto, userId?: string): Promise<ChecklistEvidence> {
    const response = await this.responseRepository.findOne({ where: { id: responseId } });
    if (!response) throw new NotFoundException('Response not found');
    const evidence = this.evidenceRepository.create({
      ...dto,
      responseId,
      uploadedById: userId,
    });
    const saved = await this.evidenceRepository.save(evidence);

    await this.auditTrailService.log({
      entityType: 'checklist_evidence',
      entityId: saved.id,
      action: 'checklist_evidence.added',
      metadata: { fileType: saved.fileType, responseId },
      userId,
    });

    return saved;
  }

  async removeEvidence(evidenceId: string, userId?: string): Promise<void> {
    const evidence = await this.evidenceRepository.findOne({ where: { id: evidenceId } });
    if (!evidence) throw new NotFoundException('Evidence not found');
    await this.evidenceRepository.update(evidenceId, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'checklist_evidence',
      entityId: evidenceId,
      action: 'checklist_evidence.deleted',
      metadata: { fileType: evidence.fileType },
      userId,
    });
  }
}
