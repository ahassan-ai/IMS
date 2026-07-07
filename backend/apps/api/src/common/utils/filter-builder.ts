import { FindOptionsWhere, Between, In, FindOptionsOrder, SelectQueryBuilder, Brackets, ObjectLiteral } from 'typeorm';

export interface FilterOptions {
  searchFields?: string[];
  dateRangeFields?: { field: string; startKey: string; endKey: string }[];
  exactFields?: string[];
  arrayFields?: string[];
}

export function buildWhere<T extends ObjectLiteral>(
  filters: Record<string, unknown>,
  options: FilterOptions,
): FindOptionsWhere<T> {
  const where = {} as Record<string, unknown>;

  for (const field of options.exactFields || []) {
    if (filters[field] !== undefined && filters[field] !== '') {
      where[field] = filters[field];
    }
  }

  for (const field of options.arrayFields || []) {
    if (filters[field] !== undefined && filters[field] !== '') {
      const values = (Array.isArray(filters[field]) ? filters[field] : [filters[field]]).filter(Boolean);
      if (values.length > 0) {
        where[field] = In(values as unknown[]);
      }
    }
  }

  for (const { field, startKey, endKey } of options.dateRangeFields || []) {
    if (filters[startKey] || filters[endKey]) {
      const start = filters[startKey] ? new Date(filters[startKey] as string) : new Date(0);
      const end = filters[endKey] ? new Date(filters[endKey] as string) : new Date(Date.UTC(9999, 11, 31));
      where[field] = Between(start, end);
    }
  }

  return where as FindOptionsWhere<T>;
}

export function applySearch<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  search: string | undefined,
  searchFields: string[],
  alias = 'entity',
): SelectQueryBuilder<T> {
  if (search && searchFields.length > 0) {
    const searchTerm = `%${search}%`;
    qb.andWhere(
      new Brackets((q) => {
        searchFields.forEach((field, index) => {
          if (index === 0) {
            q.where(`${alias}.${field} ILIKE :search`, { search: searchTerm });
          } else {
            q.orWhere(`${alias}.${field} ILIKE :search`, { search: searchTerm });
          }
        });
      }),
    );
  }
  return qb;
}

export function buildOrder(sortBy?: string, sortOrder?: 'ASC' | 'DESC'): FindOptionsOrder<unknown> {
  if (sortBy) {
    return { [sortBy]: sortOrder || 'DESC' };
  }
  return { createdAt: 'DESC' as const };
}

export function buildPagination(page = 1, limit = 10): { skip: number; take: number } {
  return {
    skip: (page - 1) * limit,
    take: Math.min(limit, 100),
  };
}