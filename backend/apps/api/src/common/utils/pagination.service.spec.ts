import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, ObjectLiteral } from 'typeorm';
import { PaginationService } from './pagination.service';
import { PaginationDto, PaginationMode } from '../dto/pagination.dto';

describe('PaginationService', () => {
  let service: PaginationService;
  let mockRepo: any;

  beforeEach(async () => {
    mockRepo = {
      findAndCount: jest.fn(),
      createQueryBuilder: jest.fn(),
      count: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaginationService,
      ],
    }).compile();

    service = module.get<PaginationService>(PaginationService);
  });

  describe('OFFSET mode', () => {
    it('should return paginated results with default values', async () => {
      const data = [{ id: '1' }, { id: '2' }];
      mockRepo.findAndCount.mockResolvedValue([data, 10]);

      const result = await service.paginate(mockRepo, new PaginationDto());

      expect(result.data).toEqual(data);
      expect(result.meta.total).toBe(10);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(1);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPreviousPage).toBe(false);
    });

    it('should handle multiple pages', async () => {
      const data = Array(10).fill(null).map((_, i) => ({ id: String(i) }));
      mockRepo.findAndCount.mockResolvedValue([data, 25]);

      const dto = new PaginationDto();
      dto.page = 2;
      dto.limit = 10;
      const result = await service.paginate(mockRepo, dto);

      expect(result.meta.totalPages).toBe(3);
      expect(result.meta.hasNextPage).toBe(true);
      expect(result.meta.hasPreviousPage).toBe(true);
    });

    it('should return empty data for empty results', async () => {
      mockRepo.findAndCount.mockResolvedValue([[], 0]);

      const result = await service.paginate(mockRepo, new PaginationDto());

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
    });

    it('should apply where and order options', async () => {
      mockRepo.findAndCount.mockResolvedValue([[{ id: '1' }], 1]);

      const dto = new PaginationDto();
      dto.sortBy = 'createdAt';
      dto.sortOrder = 'ASC' as any;

      await service.paginate(mockRepo, dto, {
        where: { status: 'active' },
      });

      expect(mockRepo.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'active' },
        }),
      );
    });
  });

  describe('CURSOR mode', () => {
    let mockQb: any;

    beforeEach(() => {
      mockQb = {
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn(),
      };
      mockRepo.createQueryBuilder.mockReturnValue(mockQb);
    });

    it('should return cursor-paginated results', async () => {
      const data = [
        { id: '1', createdAt: new Date('2024-01-01') },
        { id: '2', createdAt: new Date('2024-01-02') },
      ];
      mockQb.getMany.mockResolvedValue(data);
      mockRepo.count.mockResolvedValue(10);

      const dto = new PaginationDto();
      dto.mode = PaginationMode.CURSOR;
      dto.cursor = '2024-01-01T00:00:00.000Z';
      dto.limit = 10;

      const result = await service.paginate(mockRepo, dto);

      expect(result.data).toEqual(data);
      expect(result.meta.mode).toBe(PaginationMode.CURSOR);
      expect(result.meta.hasNextPage).toBe(false);
    });

    it('should detect hasMore when data exceeds limit', async () => {
      const data = Array(11).fill(null).map((_, i) => ({
        id: String(i),
        createdAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
      }));
      mockQb.getMany.mockResolvedValue(data);
      mockRepo.count.mockResolvedValue(20);

      const dto = new PaginationDto();
      dto.mode = PaginationMode.CURSOR;
      dto.cursor = '2024-01-01T00:00:00.000Z';
      dto.limit = 10;

      const result = await service.paginate(mockRepo, dto);

      expect(result.data.length).toBe(10);
      expect(result.meta.hasNextPage).toBe(true);
    });

    it('should use cursor filter when provided', async () => {
      const data = [
        { id: '3', createdAt: new Date('2024-01-03') },
      ];
      mockQb.getMany.mockResolvedValue(data);
      mockRepo.count.mockResolvedValue(5);

      const dto = new PaginationDto();
      dto.mode = PaginationMode.CURSOR;
      dto.cursor = '2024-01-02T00:00:00.000Z';
      dto.limit = 10;

      await service.paginate(mockRepo, dto);

      expect(mockQb.andWhere).toHaveBeenCalled();
    });
  });
});
