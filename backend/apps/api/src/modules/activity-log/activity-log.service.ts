import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { ActivityLogFilterDto } from './dto/activity-log.dto';

@Injectable()
export class ActivityLogService {
  constructor(
    @InjectRepository(ActivityLog)
    private activityLogRepository: Repository<ActivityLog>,
  ) {}

  async create(data: Partial<ActivityLog>): Promise<ActivityLog> {
    const log = this.activityLogRepository.create(data);
    return this.activityLogRepository.save(log);
  }

  async findAll(
    filter: ActivityLogFilterDto,
  ): Promise<{ data: ActivityLog[]; total: number; page: number; limit: number; totalPages: number }> {
    const where: FindOptionsWhere<ActivityLog> = {};

    if (filter.entityType) where.entityType = filter.entityType;
    if (filter.entityId) where.entityId = filter.entityId;
    if (filter.userId) where.userId = filter.userId;
    if (filter.action) where.action = filter.action;
    if (filter.startDate && filter.endDate) {
      where.createdAt = Between(new Date(filter.startDate), new Date(filter.endDate));
    }

    const [data, total] = await this.activityLogRepository.findAndCount({
      where,
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: ((filter.page || 1) - 1) * (filter.limit || 10),
      take: filter.limit || 10,
    });

    return {
      data,
      total,
      page: filter.page || 1,
      limit: filter.limit || 10,
      totalPages: Math.ceil(total / (filter.limit || 10)),
    };
  }

  async findByEntity(
    entityType: string,
    entityId: string,
  ): Promise<ActivityLog[]> {
    return this.activityLogRepository.find({
      where: { entityType, entityId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }
}
