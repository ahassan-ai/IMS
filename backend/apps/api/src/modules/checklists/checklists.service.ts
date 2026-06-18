import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChecklistTemplate } from './entities/checklist-template.entity';
import { ChecklistSection } from './entities/checklist-section.entity';
import { ChecklistQuestion } from './entities/checklist-question.entity';
import { ChecklistResponse } from './entities/checklist-response.entity';
import { ChecklistEvidence } from './entities/checklist-evidence.entity';
import { CreateChecklistTemplateDto } from './dto/create-checklist-template.dto';
import { UpdateChecklistTemplateDto } from './dto/update-checklist-template.dto';
import { CreateChecklistResponseDto } from './dto/create-checklist-response.dto';
import { AddEvidenceDto } from './dto/add-evidence.dto';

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
  ) {}

  async createTemplate(dto: CreateChecklistTemplateDto): Promise<ChecklistTemplate> {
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

    return this.findOneTemplate(saved.id);
  }

  async findAllTemplates(): Promise<ChecklistTemplate[]> {
    return this.templateRepository.find({
      relations: ['standard', 'department'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOneTemplate(id: string): Promise<ChecklistTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['standard', 'department', 'sections', 'sections.questions', 'sections.questions.clause'],
      order: { sections: { sortOrder: 'ASC', questions: { sortOrder: 'ASC' } } },
    });
    if (!template) throw new NotFoundException('Checklist template not found');
    return template;
  }

  async updateTemplate(id: string, dto: UpdateChecklistTemplateDto): Promise<ChecklistTemplate> {
    const template = await this.findOneTemplate(id);
    Object.assign(template, dto);
    await this.templateRepository.save(template);
    return this.findOneTemplate(id);
  }

  async removeTemplate(id: string): Promise<void> {
    const template = await this.findOneTemplate(id);
    for (const section of template.sections || []) {
      await this.questionRepository.delete({ sectionId: section.id });
    }
    await this.sectionRepository.delete({ templateId: id });
    await this.templateRepository.remove(template);
  }

  async cloneTemplate(id: string, name: string): Promise<ChecklistTemplate> {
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

    return this.findOneTemplate(savedClone.id);
  }

  async addSection(templateId: string, dto: Partial<ChecklistSection>): Promise<ChecklistSection> {
    const template = await this.templateRepository.findOne({ where: { id: templateId } });
    if (!template) throw new NotFoundException('Template not found');
    const section = this.sectionRepository.create({ ...dto, templateId });
    return this.sectionRepository.save(section);
  }

  async updateSection(sectionId: string, dto: Partial<ChecklistSection>): Promise<ChecklistSection> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');
    Object.assign(section, dto);
    return this.sectionRepository.save(section);
  }

  async removeSection(sectionId: string): Promise<void> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId }, relations: ['questions'] });
    if (!section) throw new NotFoundException('Section not found');
    if (section.questions?.length) {
      await this.questionRepository.delete({ sectionId: section.id });
    }
    await this.sectionRepository.remove(section);
  }

  async addQuestion(sectionId: string, dto: Partial<ChecklistQuestion>): Promise<ChecklistQuestion> {
    const section = await this.sectionRepository.findOne({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');
    const question = this.questionRepository.create({ ...dto, sectionId });
    return this.questionRepository.save(question);
  }

  async updateQuestion(questionId: string, dto: Partial<ChecklistQuestion>): Promise<ChecklistQuestion> {
    const question = await this.questionRepository.findOne({ where: { id: questionId } });
    if (!question) throw new NotFoundException('Question not found');
    Object.assign(question, dto);
    return this.questionRepository.save(question);
  }

  async removeQuestion(questionId: string): Promise<void> {
    const question = await this.questionRepository.findOne({ where: { id: questionId } });
    if (!question) throw new NotFoundException('Question not found');
    await this.questionRepository.remove(question);
  }

  async createResponse(dto: CreateChecklistResponseDto, userId: string): Promise<ChecklistResponse> {
    const existing = await this.responseRepository.findOne({
      where: { auditId: dto.auditId, questionId: dto.questionId },
    });
    if (existing) throw new NotFoundException('Response already exists for this question in the audit');
    const response = this.responseRepository.create({
      ...dto,
      auditorId: userId,
      responseDate: new Date(),
    });
    return this.responseRepository.save(response);
  }

  async updateResponse(responseId: string, dto: Partial<ChecklistResponse>): Promise<ChecklistResponse> {
    const response = await this.responseRepository.findOne({
      where: { id: responseId },
      relations: ['evidence'],
    });
    if (!response) throw new NotFoundException('Response not found');
    Object.assign(response, dto);
    return this.responseRepository.save(response);
  }

  async getResponsesByAudit(auditId: string): Promise<ChecklistResponse[]> {
    return this.responseRepository.find({
      where: { auditId },
      relations: ['question', 'question.section', 'auditor', 'auditee', 'evidence'],
      order: { responseDate: 'DESC' },
    });
  }

  async submitBulkResponses(dtos: CreateChecklistResponseDto[], userId: string): Promise<ChecklistResponse[]> {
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
    return results;
  }

  async addEvidence(responseId: string, dto: AddEvidenceDto, userId: string): Promise<ChecklistEvidence> {
    const response = await this.responseRepository.findOne({ where: { id: responseId } });
    if (!response) throw new NotFoundException('Response not found');
    const evidence = this.evidenceRepository.create({
      ...dto,
      responseId,
      uploadedById: userId,
    });
    return this.evidenceRepository.save(evidence);
  }

  async removeEvidence(evidenceId: string): Promise<void> {
    const evidence = await this.evidenceRepository.findOne({ where: { id: evidenceId } });
    if (!evidence) throw new NotFoundException('Evidence not found');
    await this.evidenceRepository.remove(evidence);
  }
}
