import { Injectable } from '@nestjs/common';
import { Repository, FindManyOptions, FindOptionsWhere, FindOptionsRelations, ObjectLiteral } from 'typeorm';
import { PaginationDto, PaginatedResult, PaginationMode } from '../dto/pagination.dto';

@Injectable()
export class PaginationService {
  async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    paginationDto: PaginationDto,
    options?: {
      where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
      relations?: FindOptionsRelations<T>;
      order?: Record<string, 'ASC' | 'DESC'>;
      withDeleted?: boolean;
    },
  ): Promise<PaginatedResult<T>> {
    const {
      page = 1,
      limit = 10,
      sortBy,
      sortOrder = 'DESC',
      mode = PaginationMode.OFFSET,
      cursor,
      direction = 'forward',
      withDeleted,
    } = paginationDto;

    const order = (options?.order || (sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' })) as any;

    if (mode === PaginationMode.CURSOR && cursor) {
      return this.cursorPaginate(repository, paginationDto, options, order);
    }

    const findOptions: FindManyOptions<T> = {
      where: options?.where,
      relations: options?.relations,
      order,
      skip: (page - 1) * limit,
      take: limit,
      withDeleted: withDeleted || options?.withDeleted,
    };

    const [data, total] = await repository.findAndCount(findOptions);
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        mode,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  private async cursorPaginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    paginationDto: PaginationDto,
    options?: {
      where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
      relations?: FindOptionsRelations<T>;
      withDeleted?: boolean;
    },
    order?: Record<string, 'ASC' | 'DESC'>,
  ): Promise<PaginatedResult<T>> {
    const { limit = 10, cursor, direction = 'forward' } = paginationDto;
    const sortField = Object.keys(order || { createdAt: 'DESC' })[0] || 'createdAt';

    const qb = repository.createQueryBuilder('entity');

    if (options?.where) {
      qb.andWhere(options.where as any);
    }

    const op = direction === 'forward' ? '>' : '<';
    if (cursor) {
      qb.andWhere(`entity.${sortField} ${op} :cursor`, { cursor });
    }

    qb.orderBy(`entity.${sortField}`, direction === 'forward' ? 'ASC' : 'DESC');
    qb.take(limit + 1);

    const data = await qb.getMany();
    const hasMore = data.length > limit;
    if (hasMore) data.pop();

    const nextCursor = data.length > 0 ? String((data[data.length - 1] as Record<string, unknown>)[sortField] ?? '') : undefined;
    const total = await repository.count({ where: options?.where });

    return {
      data,
      meta: {
        total,
        page: 0,
        limit,
        totalPages: Math.ceil(total / limit),
        mode: PaginationMode.CURSOR,
        hasNextPage: hasMore,
        hasPreviousPage: direction === 'backward',
        nextCursor,
      },
    };
  }
}
