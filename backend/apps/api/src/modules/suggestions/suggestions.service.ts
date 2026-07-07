import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Suggestion } from './entities/suggestion.entity';
import { CreateSuggestionDto, UpdateSuggestionDto } from './dto/suggestion.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class SuggestionsService {
  constructor(
    @InjectRepository(Suggestion)
    private suggestionRepository: Repository<Suggestion>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateSuggestionNumber(): Promise<string> {
    const last = await this.suggestionRepository.createQueryBuilder('s').select('s.suggestionNumber').orderBy('s.suggestionNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.suggestionNumber.split('-')[1], 10) + 1 : 1;
    return `SUG-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateSuggestionDto, userId?: string): Promise<Suggestion> {
    const suggestion = this.suggestionRepository.create({ ...dto, suggestionNumber: await this.generateSuggestionNumber(), submittedById: userId });
    const saved = await this.suggestionRepository.save(suggestion);

    await this.auditTrailService.log({
      entityType: 'suggestion',
      entityId: saved.id,
      action: 'suggestion.created',
      metadata: { suggestionNumber: saved.suggestionNumber, title: saved.title },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.suggestionRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    submittedBy: true,
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Suggestion> {
    const suggestion = await this.suggestionRepository.findOne({ where: { id }, relations: {
    submittedBy: true,
    reviewedBy: true,
    department: true
} });
    if (!suggestion) throw new NotFoundException(`Suggestion ${id} not found`);
    return suggestion;
  }

  async update(id: string, dto: UpdateSuggestionDto, userId?: string): Promise<Suggestion> {
    const suggestion = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (suggestion as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(suggestion, dto);
    const saved = await this.suggestionRepository.save(suggestion);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'suggestion',
        entityId: id,
        action: 'suggestion.updated',
        changes,
        metadata: { suggestionNumber: saved.suggestionNumber, title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<Suggestion> {
    const result = await duplicateEntity(this.suggestionRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.suggestionNumber;
      clone.status = 'submitted';
      clone.reviewedById = null;
      clone.reviewDate = null;
      clone.reviewNotes = null;
      clone.implementedDate = null;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'suggestion',
      entityId: result.id,
      action: 'suggestion.duplicated',
      metadata: { sourceSuggestionId: id, title: result.title },
      userId,
    });

    return result;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const suggestion = await this.findOne(id);
    await this.suggestionRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'suggestion',
      entityId: id,
      action: 'suggestion.deleted',
      metadata: { suggestionNumber: suggestion.suggestionNumber, title: suggestion.title },
      userId,
    });
  }
}
