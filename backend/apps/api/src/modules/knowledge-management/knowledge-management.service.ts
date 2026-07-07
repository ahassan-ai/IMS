import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { KnowledgeArticle } from './entities/knowledge-article.entity';
import { CreateKnowledgeArticleDto, UpdateKnowledgeArticleDto, KnowledgeArticleFilterDto } from './dto/knowledge.dto';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class KnowledgeManagementService {
  private readonly logger = new Logger(KnowledgeManagementService.name);

  constructor(
    @InjectRepository(KnowledgeArticle)
    private articleRepository: Repository<KnowledgeArticle>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateArticleNumber(): Promise<string> {
    const last = await this.articleRepository
      .createQueryBuilder('k')
      .select('k.articleNumber', 'articleNumber')
      .orderBy('k."articleNumber"', 'DESC')
      .getRawOne();
    let nextSeq = 1;
    if (last?.articleNumber) {
      const parts = last.articleNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `KNW-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateKnowledgeArticleDto, userId?: string): Promise<KnowledgeArticle> {
    const article = this.articleRepository.create({
      ...dto,
      articleNumber: await this.generateArticleNumber(),
    });
    const saved = await this.articleRepository.save(article);

    await this.auditTrailService.log({
      entityType: 'knowledge_article',
      entityId: saved.id,
      action: 'knowledge_article.created',
      metadata: { title: saved.title, articleNumber: saved.articleNumber },
      userId,
    });

    return saved;
  }

  async findAll(filter?: KnowledgeArticleFilterDto) {
    const page = filter?.page || 1;
    const limit = filter?.limit || 10;
    const where: FindOptionsWhere<KnowledgeArticle> = {};
    if (filter?.type) where.type = filter.type;
    if (filter?.category) where.category = filter.category;
    if (filter?.status) where.status = filter.status;
    const findWhere = filter?.search
      ? [
          { ...where, title: Like(`%${filter.search}%`) },
          { ...where, content: Like(`%${filter.search}%`) },
        ]
      : where;
    const [data, total] = await this.articleRepository.findAndCount({
      where: findWhere,
      relations: {
    author: true,
    department: true
},
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<KnowledgeArticle> {
    const article = await this.articleRepository.findOne({
      where: { id },
      relations: {
    author: true,
    department: true
},
    });
    if (!article) throw new NotFoundException(`Knowledge article ${id} not found`);
    return article;
  }

  async update(id: string, dto: UpdateKnowledgeArticleDto, userId?: string): Promise<KnowledgeArticle> {
    const article = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (article as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(article, dto);
    const saved = await this.articleRepository.save(article);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'knowledge_article',
        entityId: id,
        action: 'knowledge_article.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const article = await this.findOne(id);
    await this.articleRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'knowledge_article',
      entityId: id,
      action: 'knowledge_article.deleted',
      metadata: { title: article.title },
      userId,
    });
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<KnowledgeArticle> {
    const duplicated = await duplicateEntity(this.articleRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.articleNumber;
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'knowledge_article',
      entityId: duplicated.id,
      action: 'knowledge_article.duplicated',
      metadata: { title: duplicated.title, sourceArticleId: id },
      userId,
    });

    return duplicated;
  }

  async getCategories(): Promise<string[]> {
    const result = await this.articleRepository
      .createQueryBuilder('k')
      .select('DISTINCT k.category', 'category')
      .where('k.category IS NOT NULL')
      .orderBy('k."category"')
      .getRawMany();
    return result.map(r => r.category);
  }

  async getRecent(limit = 5): Promise<KnowledgeArticle[]> {
    return this.articleRepository.find({
      where: { status: 'published' },
      relations: {
    author: true
},
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}