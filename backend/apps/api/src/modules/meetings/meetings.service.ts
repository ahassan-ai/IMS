import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Meeting } from './entities/meeting.entity';
import { MeetingMinute } from './entities/meeting-minute.entity';
import { CreateMeetingDto, UpdateMeetingDto, CreateMeetingMinuteDto, UpdateMeetingMinuteDto } from './dto/meeting.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class MeetingsService {
  constructor(
    @InjectRepository(Meeting)
    private meetingRepository: Repository<Meeting>,
    @InjectRepository(MeetingMinute)
    private minuteRepository: Repository<MeetingMinute>,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateMeetingNumber(): Promise<string> {
    const last = await this.meetingRepository.createQueryBuilder('m').select('m.meetingNumber').orderBy('m.meetingNumber', 'DESC').getRawOne();
    const nextSeq = last ? parseInt(last.meetingNumber.split('-')[1], 10) + 1 : 1;
    return `MTG-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateMeetingDto, userId?: string): Promise<Meeting> {
    const meeting = this.meetingRepository.create({ ...dto, meetingNumber: await this.generateMeetingNumber() });
    const saved = await this.meetingRepository.save(meeting);

    await this.auditTrailService.log({
      entityType: 'meeting',
      entityId: saved.id,
      action: 'meeting.created',
      metadata: { title: saved.title, meetingNumber: saved.meetingNumber },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { date: 'DESC' };
    const [data, total] = await this.meetingRepository.findAndCount({ order, skip: (page - 1) * limit, take: limit, relations: {
    organizedBy: true,
    department: true
} });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Meeting> {
    const meeting = await this.meetingRepository.findOne({ where: { id }, relations: {
    organizedBy: true,
    department: true,
    minutes: {
                                            responsible: true
    }
} });
    if (!meeting) throw new NotFoundException(`Meeting ${id} not found`);
    return meeting;
  }

  async update(id: string, dto: UpdateMeetingDto, userId?: string): Promise<Meeting> {
    const meeting = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (meeting as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(meeting, dto);
    const saved = await this.meetingRepository.save(meeting);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'meeting',
        entityId: id,
        action: 'meeting.updated',
        changes,
        metadata: { title: saved.title },
        userId,
      });
    }

    return saved;
  }

  async duplicate(id: string, name?: string, userId?: string): Promise<Meeting> {
    const duplicated = await duplicateEntity(this.meetingRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.meetingNumber;
      clone.status = 'scheduled';
      return clone;
    });

    await this.auditTrailService.log({
      entityType: 'meeting',
      entityId: duplicated.id,
      action: 'meeting.duplicated',
      metadata: { title: duplicated.title, sourceMeetingId: id },
      userId,
    });

    return duplicated;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const meeting = await this.findOne(id);
    await this.meetingRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'meeting',
      entityId: id,
      action: 'meeting.deleted',
      metadata: { title: meeting.title },
      userId,
    });
  }

  async addMinute(dto: CreateMeetingMinuteDto, userId?: string): Promise<MeetingMinute> {
    const saved = await this.minuteRepository.save(this.minuteRepository.create(dto));

    await this.auditTrailService.log({
      entityType: 'meeting_minute',
      entityId: saved.id,
      action: 'meeting_minute.created',
      metadata: { meetingId: dto.meetingId, topic: saved.topic },
      userId,
    });

    return saved;
  }

  async updateMinute(id: string, dto: UpdateMeetingMinuteDto, userId?: string): Promise<MeetingMinute> {
    const minute = await this.minuteRepository.findOne({ where: { id } });
    if (!minute) throw new NotFoundException(`Minute ${id} not found`);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (minute as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(minute, dto);
    const saved = await this.minuteRepository.save(minute);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'meeting_minute',
        entityId: id,
        action: 'meeting_minute.updated',
        changes,
        metadata: { topic: saved.topic },
        userId,
      });
    }

    return saved;
  }

  async removeMinute(id: string, userId?: string): Promise<void> {
    const minute = await this.minuteRepository.findOne({ where: { id } });
    if (!minute) throw new NotFoundException(`Minute ${id} not found`);
    await this.minuteRepository.update(id, { deletedAt: new Date(), deletedBy: userId });

    await this.auditTrailService.log({
      entityType: 'meeting_minute',
      entityId: id,
      action: 'meeting_minute.deleted',
      metadata: { topic: minute.topic },
      userId,
    });
  }

  async findMinutes(meetingId: string): Promise<MeetingMinute[]> {
    return this.minuteRepository.find({ where: { meetingId }, order: { createdAt: 'ASC' }, relations: {
    responsible: true
} });
  }
}
