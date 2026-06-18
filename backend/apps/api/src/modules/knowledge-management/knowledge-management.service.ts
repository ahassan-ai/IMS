import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { KnowledgeArticle } from './entities/knowledge-article.entity';
import { CreateKnowledgeArticleDto, UpdateKnowledgeArticleDto, KnowledgeArticleFilterDto } from './dto/knowledge.dto';

@Injectable()
export class KnowledgeManagementService {
  private readonly logger = new Logger(KnowledgeManagementService.name);

  constructor(
    @InjectRepository(KnowledgeArticle)
    private articleRepository: Repository<KnowledgeArticle>,
  ) {}

  private async generateArticleNumber(): Promise<string> {
    const last = await this.articleRepository
      .createQueryBuilder('k')
      .select('k.articleNumber', 'articleNumber')
      .orderBy('k.articleNumber', 'DESC')
      .getRawOne();
    let nextSeq = 1;
    if (last?.articleNumber) {
      const parts = last.articleNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `KNW-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateKnowledgeArticleDto): Promise<KnowledgeArticle> {
    const article = this.articleRepository.create({
      ...dto,
      articleNumber: await this.generateArticleNumber(),
    });
    return this.articleRepository.save(article);
  }

  async findAll(filter?: KnowledgeArticleFilterDto): Promise<KnowledgeArticle[]> {
    const where: any = {};
    if (filter?.type) where.type = filter.type;
    if (filter?.category) where.category = filter.category;
    if (filter?.status) where.status = filter.status;
    if (filter?.search) {
      return this.articleRepository.find({
        where: [
          { ...where, title: Like(`%${filter.search}%`) },
          { ...where, content: Like(`%${filter.search}%`) },
        ],
        relations: ['author', 'department'],
        order: { createdAt: 'DESC' },
      });
    }
    return this.articleRepository.find({
      where,
      relations: ['author', 'department'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<KnowledgeArticle> {
    const article = await this.articleRepository.findOne({
      where: { id },
      relations: ['author', 'department'],
    });
    if (!article) throw new NotFoundException(`Knowledge article ${id} not found`);
    return article;
  }

  async update(id: string, dto: UpdateKnowledgeArticleDto): Promise<KnowledgeArticle> {
    const article = await this.findOne(id);
    Object.assign(article, dto);
    return this.articleRepository.save(article);
  }

  async remove(id: string): Promise<void> {
    const article = await this.findOne(id);
    await this.articleRepository.remove(article);
  }

  async getCategories(): Promise<string[]> {
    const result = await this.articleRepository
      .createQueryBuilder('k')
      .select('DISTINCT k.category', 'category')
      .where('k.category IS NOT NULL')
      .orderBy('k.category')
      .getRawMany();
    return result.map(r => r.category);
  }

  async getRecent(limit = 5): Promise<KnowledgeArticle[]> {
    return this.articleRepository.find({
      where: { status: 'published' },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}