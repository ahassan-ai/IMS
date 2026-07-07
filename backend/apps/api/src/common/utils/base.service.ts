import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Repository, FindOptionsWhere, FindOptionsRelations, DeepPartial } from 'typeorm';
import { PaginationService } from './pagination.service';
import { PaginationDto, PaginatedResult } from '../dto/pagination.dto';

@Injectable()
export abstract class BaseService<T extends { id: string }> {
  protected abstract readonly entityName: string;

  constructor(
    protected readonly repository: Repository<T>,
    protected readonly paginationService: PaginationService,
  ) {}

  async findAll(
    paginationDto?: PaginationDto,
    options?: {
      where?: FindOptionsWhere<T> | FindOptionsWhere<T>[];
      relations?: FindOptionsRelations<T>;
      order?: Record<string, 'ASC' | 'DESC'>;
      withDeleted?: boolean;
    },
  ): Promise<PaginatedResult<T>> {
    return this.paginationService.paginate(this.repository, paginationDto || new PaginationDto(), options);
  }

  async findOne(id: string, relations?: FindOptionsRelations<T>, withDeleted?: boolean): Promise<T> {
    const where = { id } as T extends { id: string } ? FindOptionsWhere<T> : never;
    const entity = await this.repository.findOne({
      where,
      relations,
      withDeleted,
    });
    if (!entity) throw new NotFoundException(`${this.entityName} not found`);
    return entity;
  }

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity as DeepPartial<T>);
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    const entity = await this.findOne(id);
    Object.assign(entity, data);
    return this.repository.save(entity);
  }

  async softRemove(id: string, deletedBy?: string): Promise<void> {
    const entity = await this.findOne(id);
    if (!('deletedAt' in (entity as Record<string, unknown>))) {
      await this.repository.remove(entity);
      return;
    }
    (entity as Record<string, unknown>).deletedAt = new Date();
    if (deletedBy) {
      (entity as Record<string, unknown>).deletedBy = deletedBy;
    }
    await this.repository.save(entity);
  }

  async restore(id: string): Promise<T> {
    const entity = await this.findOne(id, undefined, true);
    if (!('deletedAt' in (entity as Record<string, unknown>))) {
      throw new ForbiddenException(`${this.entityName} does not support soft delete`);
    }
    (entity as Record<string, unknown>).deletedAt = null;
    (entity as Record<string, unknown>).deletedBy = null;
    return this.repository.save(entity);
  }

  async remove(id: string): Promise<void> {
    const entity = await this.findOne(id);
    await this.repository.remove(entity);
  }

  async count(where?: FindOptionsWhere<T> | FindOptionsWhere<T>[]): Promise<number> {
    return this.repository.count({ where });
  }
}
