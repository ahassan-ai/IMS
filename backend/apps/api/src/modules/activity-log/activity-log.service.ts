import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { ActivityLogFilterDto } from './dto/activity-log.dto';
import { PaginatedResult, PaginationMode } from '../../common/dto/pagination.dto';
import { PaginationService } from '../../common/utils/pagination.service';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private activityLogRepository: Repository<ActivityLog>,
    private paginationService: PaginationService,
  ) {}

  async create(data: Partial<ActivityLog>): Promise<ActivityLog> {
    const log = this.activityLogRepository.create(data);
    return this.activityLogRepository.save(log);
  }

  async findAll(filter: ActivityLogFilterDto): Promise<PaginatedResult<ActivityLog>> {
    const where: FindOptionsWhere<ActivityLog> = {};

    if (filter.entityType) where.entityType = filter.entityType;
    if (filter.entityId) where.entityId = filter.entityId;
    if (filter.userId) where.userId = filter.userId;
    if (filter.action) where.action = filter.action;
    if (filter.startDate && filter.endDate) {
      where.createdAt = Between(new Date(filter.startDate), new Date(filter.endDate));
    }

    const paginateFilter = { ...filter, mode: filter.mode || PaginationMode.CURSOR };

    return this.paginationService.paginate(this.activityLogRepository, paginateFilter, {
      where,
      relations: { user: true },
    });
  }

  async findByEntity(
    entityType: string,
    entityId: string,
  ): Promise<ActivityLog[]> {
    return this.activityLogRepository.find({
      where: { entityType, entityId },
      relations: {
    user: true
},
      order: { createdAt: 'DESC' },
    });
  }
}
