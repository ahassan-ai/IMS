import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AiService } from '../ai/ai.service';
import { SearchResultDto, SearchResponseDto } from './dto/search.dto';

interface SearchEntityConfig {
  table: string;
  type: string;
  titleField: string;
  searchFields: string[];
  descFields: string[];
  urlPrefix: string;
}

const ENTITY_CONFIGS: SearchEntityConfig[] = [
  {
    table: 'audits',
    type: 'audit',
    titleField: 'title',
    searchFields: ['title', 'scope', 'objectives', 'criteria', 'auditNumber'],
    descFields: ['scope', 'objectives', 'criteria'],
    urlPrefix: '/audits',
  },
  {
    table: 'findings',
    type: 'finding',
    titleField: 'findingNumber',
    searchFields: ['findingNumber', 'description', 'evidence'],
    descFields: ['description', 'evidence'],
    urlPrefix: '/findings',
  },
  {
    table: 'ncrs',
    type: 'ncr',
    titleField: 'ncrNumber',
    searchFields: ['ncrNumber', 'description', 'evidence', 'rootCause'],
    descFields: ['description', 'evidence', 'rootCause'],
    urlPrefix: '/ncrs',
  },
  {
    table: 'capa_records',
    type: 'capa',
    titleField: 'capaNumber',
    searchFields: ['capaNumber', 'title', 'description', 'rootCauseDescription', 'actionPlan'],
    descFields: ['description', 'rootCauseDescription', 'actionPlan'],
    urlPrefix: '/capa',
  },
  {
    table: 'documents',
    type: 'document',
    titleField: 'title',
    searchFields: ['title', 'documentNumber', 'code', 'type', 'keywords'],
    descFields: ['documentNumber', 'code', 'type'],
    urlPrefix: '/documents',
  },
  {
    table: 'risks',
    type: 'risk',
    titleField: 'title',
    searchFields: ['title', 'riskNumber', 'description', 'riskCategory'],
    descFields: ['description', 'riskCategory'],
    urlPrefix: '/risks',
  },
  {
    table: 'opportunities',
    type: 'opportunity',
    titleField: 'title',
    searchFields: ['title', 'opportunityNumber', 'description', 'potentialBenefit'],
    descFields: ['description', 'potentialBenefit'],
    urlPrefix: '/opportunities',
  },
  {
    table: 'compliance_obligations',
    type: 'compliance',
    titleField: 'title',
    searchFields: ['title', 'obligationNumber', 'description', 'regulatoryBody'],
    descFields: ['description', 'regulatoryBody'],
    urlPrefix: '/compliance',
  },
  {
    table: 'knowledge_articles',
    type: 'knowledge',
    titleField: 'title',
    searchFields: ['title', 'articleNumber', 'content', 'category', 'tags'],
    descFields: ['content'],
    urlPrefix: '/knowledge',
  },
];

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private dataSource: DataSource,
    private aiService: AiService,
  ) {}

  async search(q: string, type?: string, page = 1, limit = 20): Promise<SearchResponseDto> {
    const query = q?.trim() || '';
    if (!query) {
      return { results: [], total: 0, page, limit, query, groupedResults: {} };
    }

    const types = type && type !== 'all' ? [type] : ENTITY_CONFIGS.map(c => c.type);
    const configs = ENTITY_CONFIGS.filter(c => types.includes(c.type));

    const allResults: SearchResultDto[] = [];
    for (const config of configs) {
      try {
        const results = await this.searchEntity(query, config);
        allResults.push(...results);
      } catch (err) {
        this.logger.error(`Search failed for ${config.type}: ${err}`);
      }
    }

    allResults.sort((a, b) => b.score - a.score);

    const total = allResults.length;
    const paginated = allResults.slice((page - 1) * limit, page * limit);

    const groupedResults: Record<string, SearchResultDto[]> = {};
    for (const r of paginated) {
      if (!groupedResults[r.type]) groupedResults[r.type] = [];
      groupedResults[r.type].push(r);
    }

    return { results: paginated, total, page, limit, query, groupedResults };
  }

  private async searchEntity(query: string, config: SearchEntityConfig): Promise<SearchResultDto[]> {
    const searchExpr = config.searchFields.map(f => `coalesce("${f}"::text, '')`).join(` || ' ' || `);
    const descExpr = config.descFields.map(f => `coalesce("${f}"::text, '')`).join(` || ' ' || `);
    const configType = config.type;

    const sql = `
      SELECT id,
        "${config.titleField}" as title,
        ${descExpr} as description,
        ts_rank(to_tsvector('simple', ${searchExpr}), plainto_tsquery('simple', $1)) as score,
        "createdAt", "updatedAt"
      FROM "${config.table}"
      WHERE to_tsvector('simple', ${searchExpr}) @@ plainto_tsquery('simple', $1)
      ORDER BY score DESC
      LIMIT 50
    `;

    const rows = await this.dataSource.query(sql, [query]);

    return rows.map((row: Record<string, unknown>) => ({
      id: row.id,
      type: configType,
      title: (row.title as string) || '',
      description: ((row.description as string) || '').substring(0, 400),
      url: `${config.urlPrefix}/${row.id}`,
      score: (row.score as number) || 0,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async semanticSearch(q: string, page = 1, limit = 20): Promise<SearchResponseDto> {
    const query = q?.trim() || '';
    if (!query) {
      return { results: [], total: 0, page, limit, query: q, groupedResults: {} };
    }

    const ftsResults = await this.search(query, 'all', 1, 100);

    if (!this.aiService['configService']?.get('AI_API_KEY')) {
      return ftsResults;
    }

    try {
      const aiResponse = await this.aiService['processWithAi'](
        `semantic-search:${query}`,
        'You are a search relevance analyst. Given the query and search results, re-rank them by relevance. Return a JSON array of result indices in order of relevance (0-based). Max 20 items.',
        `Query: "${query}"\n\nResults:\n${ftsResults.results.map((r, i) => `[${i}] ${r.type}: ${r.title} - ${r.description.substring(0, 200)}`).join('\n')}`,
      );

      if (aiResponse.success && Array.isArray(aiResponse.data)) {
        const reranked = aiResponse.data
          .filter((idx: number) => idx >= 0 && idx < ftsResults.results.length)
          .map((idx: number) => ftsResults.results[idx]);

        const paginated = reranked.slice((page - 1) * limit, page * limit);
        const groupedResults: Record<string, SearchResultDto[]> = {};
        for (const r of paginated) {
          if (!groupedResults[r.type]) groupedResults[r.type] = [];
          groupedResults[r.type].push(r);
        }

        return { results: paginated, total: reranked.length, page, limit, query, groupedResults };
      }
    } catch (err) {
      this.logger.warn(`AI re-ranking failed, falling back to FTS: ${err}`);
    }

    return ftsResults;
  }
}
