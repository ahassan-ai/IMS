import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { Meeting } from './entities/meeting.entity';
import { MeetingMinute } from './entities/meeting-minute.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

describe('MeetingsService', () => {
  let service: MeetingsService;
  let meetingRepository: jest.Mocked<Repository<Meeting>>;
  let minuteRepository: jest.Mocked<Repository<MeetingMinute>>;
  const auditTrailService = { log: jest.fn() };

  const mockMeeting = {
    id: 'mtg-1',
    meetingNumber: 'MTG-00001',
    title: 'QHSE Review',
    date: new Date('2026-06-15'),
    status: 'scheduled',
    organizedBy: null,
    department: null,
    minutes: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as Meeting;

  const mockMinute = {
    id: 'min-1',
    meetingId: 'mtg-1',
    topic: 'Action Item 1',
    discussion: 'Discuss QHSE findings',
    status: 'open',
    responsible: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as MeetingMinute;

  let mtgQbGetRawOne: jest.Mock;

  beforeEach(async () => {
    mtgQbGetRawOne = jest.fn().mockResolvedValue({ meetingNumber: 'MTG-00005' });

    meetingRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as Meeting),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      remove: jest.fn().mockResolvedValue(undefined),
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawOne: mtgQbGetRawOne,
      } as any),
    } as unknown as jest.Mocked<Repository<Meeting>>;

    minuteRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto as MeetingMinute),
      save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      remove: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<Repository<MeetingMinute>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MeetingsService,
        { provide: getRepositoryToken(Meeting), useValue: meetingRepository },
        { provide: getRepositoryToken(MeetingMinute), useValue: minuteRepository },
        { provide: AuditTrailService, useValue: auditTrailService },
      ],
    }).compile();

    service = module.get<MeetingsService>(MeetingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a meeting with generated number', async () => {
      const dto = { title: 'New Meeting', date: '2026-06-20' };
      meetingRepository.save.mockResolvedValue({ ...mockMeeting, title: 'New Meeting', meetingNumber: 'MTG-00006' } as Meeting);

      const result = await service.create(dto as any);

      expect(result.meetingNumber).toBe('MTG-00006');
      expect(meetingRepository.create).toHaveBeenCalled();
      expect(meetingRepository.save).toHaveBeenCalled();
    });

    it('should generate MTG-00001 when no meetings exist', async () => {
      mtgQbGetRawOne.mockResolvedValue(null);
      meetingRepository.save.mockResolvedValue({ ...mockMeeting, meetingNumber: 'MTG-00001' } as Meeting);

      const result = await service.create({ title: 'First Meeting', date: '2026-06-01' } as any);

      expect(result.meetingNumber).toBe('MTG-00001');
    });
  });

  describe('findAll', () => {
    it('should return paginated meetings', async () => {
      const meetings = [mockMeeting];
      meetingRepository.findAndCount.mockResolvedValue([meetings, 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(meetingRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
          relations: { organizedBy: true, department: true },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a meeting by id', async () => {
      meetingRepository.findOne.mockResolvedValue(mockMeeting);

      const result = await service.findOne('mtg-1');

      expect(result.id).toBe('mtg-1');
      expect(meetingRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'mtg-1' },
        relations: { organizedBy: true, department: true, minutes: { responsible: true } },
      });
    });

    it('should throw NotFoundException for missing meeting', async () => {
      meetingRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a meeting', async () => {
      meetingRepository.findOne.mockResolvedValue(mockMeeting);
      meetingRepository.save.mockResolvedValue({ ...mockMeeting, title: 'Updated Meeting' } as Meeting);

      const result = await service.update('mtg-1', { title: 'Updated Meeting' } as any);

      expect(result.title).toBe('Updated Meeting');
    });
  });

  describe('duplicate', () => {
    it('should duplicate a meeting', async () => {
      meetingRepository.findOne.mockResolvedValue(mockMeeting);
      meetingRepository.create.mockReturnValue({ title: 'QHSE Review (Copy)', status: 'scheduled' } as Meeting);
      meetingRepository.save.mockResolvedValue({ ...mockMeeting, id: 'mtg-2', title: 'QHSE Review (Copy)', status: 'scheduled' } as Meeting);

      const result = await service.duplicate('mtg-1', 'QHSE Review (Copy)');

      expect(result).toBeDefined();
    });
  });

  describe('remove', () => {
    it('should soft-delete a meeting', async () => {
      meetingRepository.findOne.mockResolvedValue(mockMeeting);

      await service.remove('mtg-1');

      expect(meetingRepository.update).toHaveBeenCalledWith('mtg-1', { deletedAt: expect.any(Date), deletedBy: undefined });
    });
  });

  describe('addMinute', () => {
    it('should add a minute to a meeting', async () => {
      const dto = { meetingId: 'mtg-1', topic: 'New Action', discussion: 'Details' };
      minuteRepository.save.mockResolvedValue({ id: 'min-2', ...dto } as unknown as MeetingMinute);

      const result = await service.addMinute(dto as any);

      expect(result.id).toBe('min-2');
      expect(minuteRepository.create).toHaveBeenCalledWith(dto);
      expect(minuteRepository.save).toHaveBeenCalled();
    });
  });

  describe('updateMinute', () => {
    it('should update a minute', async () => {
      minuteRepository.findOne.mockResolvedValue(mockMinute);
      minuteRepository.save.mockResolvedValue({ ...mockMinute, status: 'completed' } as MeetingMinute);

      const result = await service.updateMinute('min-1', { status: 'completed' } as any);

      expect(result.status).toBe('completed');
    });

    it('should throw NotFoundException for missing minute', async () => {
      minuteRepository.findOne.mockResolvedValue(null);

      await expect(service.updateMinute('missing', {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeMinute', () => {
    it('should soft-delete a minute', async () => {
      minuteRepository.findOne.mockResolvedValue(mockMinute);

      await service.removeMinute('min-1');

      expect(minuteRepository.update).toHaveBeenCalledWith('min-1', { deletedAt: expect.any(Date), deletedBy: undefined });
    });

    it('should throw NotFoundException for missing minute', async () => {
      minuteRepository.findOne.mockResolvedValue(null);

      await expect(service.removeMinute('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findMinutes', () => {
    it('should return minutes for a meeting', async () => {
      const minutes = [mockMinute];
      minuteRepository.find.mockResolvedValue(minutes);

      const result = await service.findMinutes('mtg-1');

      expect(result).toHaveLength(1);
      expect(minuteRepository.find).toHaveBeenCalledWith({
        where: { meetingId: 'mtg-1' },
        order: { createdAt: 'ASC' },
        relations: { responsible: true },
      });
    });
  });
});
